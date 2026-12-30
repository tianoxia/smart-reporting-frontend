<?php

use Slim\Http\Request;
use Slim\Http\Response;

function game838CsrfToken($session)
{
	if (empty($session->csrfToken))
		$session->csrfToken = hash_hmac('sha256', 'game838-csrf', session_id());
	return $session->csrfToken;
}

function game838ValidCsrf($session, $token)
{
	return is_string($token) && hash_equals(game838CsrfToken($session), $token);
}

function game838SameOrigin(Request $request)
{
	$origin = $request->getHeaderLine('Origin');
	if ($origin === '')
		return false;
	$scheme = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https' : 'http';
	return $origin === $scheme . '://' . $_SERVER['HTTP_HOST'];
}

function game838LocalTestOwner($settings, $session)
{
	return !empty($settings['testMode']) && !empty($session->testOwner) &&
		PHP_SAPI === 'cli-server' && isset($_SERVER['REMOTE_ADDR']) &&
		in_array($_SERVER['REMOTE_ADDR'], array('127.0.0.1', '::1'), true) &&
		isset($_SERVER['HTTP_HOST']) && $_SERVER['HTTP_HOST'] === '127.0.0.1:8086';
}

function game838OwnerSession($settings, $session)
{
	return !empty($session->mid) &&
		(game838LocalTestOwner($settings, $session) || !empty($session->access_token));
}

function game838ApiRequest($settings, $path, $method, $payload, $accessToken, $localTestOwner)
{
	$headers = array('Accept: application/json');
	$options = array(
		CURLOPT_URL => rtrim($settings['apibaseUrl'], '/') . $path,
		CURLOPT_CUSTOMREQUEST => $method,
		CURLOPT_RETURNTRANSFER => true,
		CURLOPT_CONNECTTIMEOUT => 3,
		CURLOPT_TIMEOUT => 30,
		CURLOPT_FOLLOWLOCATION => false,
		CURLOPT_PROXY => ''
	);
	if ($payload !== null) {
		$options[CURLOPT_POSTFIELDS] = json_encode($payload);
		$headers[] = 'Content-Type: application/json';
	}
	if (!empty($accessToken))
		$headers[] = 'Authorization: Bearer ' . $accessToken;
	if ($localTestOwner)
		$headers[] = 'X-Local-Test-Owner: true';
	$options[CURLOPT_HTTPHEADER] = $headers;

	$curl = curl_init();
	curl_setopt_array($curl, $options);
	$body = curl_exec($curl);
	if ($body === false) {
		$error = curl_error($curl);
		curl_close($curl);
		error_log('Local API request failed: ' . $error);
		return array('status' => 502, 'body' => '');
	}
	$status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
	curl_close($curl);
	return array('status' => $status, 'body' => $body);
}

function game838OwnerApiRequest($settings, $session, $path, $method, $payload)
{
	$localTestOwner = game838LocalTestOwner($settings, $session);
	$accessToken = $localTestOwner ? 'local-test-only-not-a-clover-token' : $session->access_token;
	return game838ApiRequest($settings, $path, $method, $payload, $accessToken, $localTestOwner);
}

function game838ParseEmployees($body)
{
	$data = json_decode($body, true);
	if (!is_array($data) || !isset($data['elements']) || !is_array($data['elements']))
		return array();
	$employees = array();
	foreach ($data['elements'] as $employee) {
		if (!empty($employee['id']))
			$employees[$employee['id']] = !empty($employee['name']) ? $employee['name'] : $employee['id'];
	}
	natcasesort($employees);
	return $employees;
}

// Local test mode has no Clover login, so names come from the last 8 weeks of saved sales reports.
function game838LocalEmployees($settings, $session)
{
	$employees = array();
	for ($week = 0; $week < 8; $week++) {
		$result = game838OwnerApiRequest($settings, $session, '/api/accounting/weeklyreport', 'POST', array(
			'FromDate' => date('Y-m-d', strtotime('-' . $week . ' weeks')),
			'Login' => array('MerchantId' => $session->mid)
		));
		if ($result['status'] !== 200)
			break;
		$report = json_decode($result['body'], true);
		if (!is_array($report) || empty($report['employees']))
			continue;
		foreach ($report['employees'] as $employee) {
			$id = isset($employee['employeeId']) ? $employee['employeeId'] : '';
			if ($id !== '' && $id !== 'UNASSIGNED' && !isset($employees[$id]))
				$employees[$id] = !empty($employee['employeeName']) ? $employee['employeeName'] : $id;
		}
	}
	natcasesort($employees);
	return $employees;
}

// Returns employee ID => name, or an empty array if the list cannot be read.
function game838CloverEmployees($settings, $session, $logger)
{
	if (game838LocalTestOwner($settings, $session))
		return game838LocalEmployees($settings, $session);
	if (empty($session->access_token))
		return array();
	$baseUrl = !empty($settings['isProduction']) ? 'https://api.clover.com' : 'https://apisandbox.dev.clover.com';
	$curl = curl_init();
	curl_setopt_array($curl, array(
		CURLOPT_URL => $baseUrl . '/v3/merchants/' . rawurlencode($session->mid) . '/employees?limit=1000',
		CURLOPT_RETURNTRANSFER => true,
		CURLOPT_CONNECTTIMEOUT => 3,
		CURLOPT_TIMEOUT => 15,
		CURLOPT_HTTPHEADER => array('Accept: application/json', 'Authorization: Bearer ' . $session->access_token)
	));
	$body = curl_exec($curl);
	$status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
	curl_close($curl);
	if ($body === false || $status !== 200) {
		$logger->error('Clover employee list failed. HTTP status ' . (int) $status . '.');
		return array();
	}
	return game838ParseEmployees($body);
}

$app->get('/test/owner', function (Request $request, Response $response, array $args) {
	$settings = $this->get('settings');
	if (empty($settings['testMode']) || PHP_SAPI !== 'cli-server' ||
		!isset($_SERVER['REMOTE_ADDR']) || !in_array($_SERVER['REMOTE_ADDR'], array('127.0.0.1', '::1'), true))
		return $response->withStatus(404);
	return $this->renderer->render($response, 'local-owner-login.php', array(
		'csrfToken' => game838CsrfToken($this->session)
	));
});

$app->post('/test/owner', function (Request $request, Response $response, array $args) {
	$settings = $this->get('settings');
	if (empty($settings['testMode']) || PHP_SAPI !== 'cli-server' ||
		!isset($_SERVER['REMOTE_ADDR']) || !in_array($_SERVER['REMOTE_ADDR'], array('127.0.0.1', '::1'), true) ||
		!game838SameOrigin($request))
		return $response->withStatus(404);
	$data = $request->getParsedBody();
	$merchantId = is_array($data) && isset($data['merchantId']) ? trim($data['merchantId']) : '';
	if (!is_array($data) || !game838ValidCsrf($this->session, isset($data['csrfToken']) ? $data['csrfToken'] : null) ||
		!preg_match('/\A[A-Za-z0-9_-]{1,50}\z/', $merchantId))
		return $response->withStatus(400)->write('Invalid local test login.');
	session_regenerate_id(true);
	$this->session->mid = $merchantId;
	$this->session->testOwner = true;
	return $response->withRedirect('/', 303);
});

$app->get('/stylist/login', function (Request $request, Response $response, array $args) {
	$merchantId = $request->getQueryParam('merchantId', '');
	if (!is_string($merchantId) || !preg_match('/\A[A-Za-z0-9_-]{1,50}\z/', $merchantId))
		$merchantId = '';
	return $this->renderer->render($response, 'stylist-login.php', array(
		'csrfToken' => game838CsrfToken($this->session), 'merchantId' => $merchantId,
		'errorMessage' => $merchantId === '' ? 'Use the salon-specific sign-in link provided by the merchant owner.' : null
	));
});

$app->post('/stylist/login', function (Request $request, Response $response, array $args) {
	if (!game838SameOrigin($request))
		return $response->withStatus(403)->write('Invalid request origin.');
	$data = $request->getParsedBody();
	if (!is_array($data) || !game838ValidCsrf($this->session, isset($data['csrfToken']) ? $data['csrfToken'] : null))
		return $response->withStatus(400)->write('Invalid form token.');
	$merchantId = isset($data['merchantId']) && is_string($data['merchantId']) ? trim($data['merchantId']) : '';
	if (!preg_match('/\A[A-Za-z0-9_-]{1,50}\z/', $merchantId))
		return $this->renderer->render($response->withStatus(400), 'stylist-login.php', array(
			'csrfToken' => game838CsrfToken($this->session), 'merchantId' => '',
			'errorMessage' => 'This sign-in link is invalid. Ask the merchant owner for the correct link.'
		));
	foreach (array('username', 'password') as $field) {
		if (!isset($data[$field]) || !is_string($data[$field]) || trim($data[$field]) === '')
			return $this->renderer->render($response->withStatus(400), 'stylist-login.php', array(
				'csrfToken' => game838CsrfToken($this->session), 'merchantId' => $merchantId,
				'errorMessage' => 'Username and password are required.'
			));
	}
	$result = game838ApiRequest($this->get('settings'), '/api/accounting/stylist/login', 'POST', array(
		'MerchantId' => $merchantId, 'Username' => trim($data['username']), 'Password' => $data['password']
	), null, false);
	$login = $result['status'] === 200 ? json_decode($result['body'], true) : null;
	if (!is_array($login) || empty($login['accessToken']))
		return $this->renderer->render($response->withStatus(401), 'stylist-login.php', array(
			'csrfToken' => game838CsrfToken($this->session), 'merchantId' => $merchantId,
			'errorMessage' => 'Sign-in failed. Check your credentials and ask the merchant owner for help.'
		));
	session_regenerate_id(true);
	$this->session->stylistMerchantId = $merchantId;
	$this->session->stylistAccessToken = $login['accessToken'];
	$this->session->stylistDisplayName = isset($login['displayName']) ? $login['displayName'] : trim($data['username']);
	return $response->withRedirect('/stylist/report', 303);
});

$app->get('/stylist/report', function (Request $request, Response $response, array $args) {
	if (empty($this->session->stylistAccessToken)) {
		$merchantId = isset($this->session->stylistMerchantId) ? $this->session->stylistMerchantId : '';
		return $response->withRedirect('/stylist/login?merchantId=' . rawurlencode($merchantId), 303);
	}
	$date = $request->getQueryParam('date', date('Y-m-d'));
	if (!is_string($date) || !preg_match('/\A\d{4}-\d{2}-\d{2}\z/', $date))
		return $response->withStatus(400)->write('Invalid report date.');
	$result = game838ApiRequest($this->get('settings'), '/api/accounting/stylist/weeklyreport', 'POST', array(
		'FromDate' => $date
	), $this->session->stylistAccessToken, false);
	$report = $result['status'] === 200 ? json_decode($result['body'], true) : null;
	if (!is_array($report)) {
		unset($this->session->stylistAccessToken, $this->session->stylistDisplayName);
		return $this->renderer->render($response->withStatus($result['status'] >= 400 ? $result['status'] : 502),
			'stylist-login.php', array('csrfToken' => game838CsrfToken($this->session),
				'merchantId' => $this->session->stylistMerchantId,
				'errorMessage' => 'Unable to load your report. Please sign in again.'));
	}
	return $this->renderer->render($response, 'stylist-report.php', array(
		'csrfToken' => game838CsrfToken($this->session), 'displayName' => $this->session->stylistDisplayName,
		'reportDate' => $date, 'report' => $report
	));
});

$app->post('/stylist/logout', function (Request $request, Response $response, array $args) {
	if (!game838SameOrigin($request))
		return $response->withStatus(403)->write('Invalid request origin.');
	$data = $request->getParsedBody();
	if (!is_array($data) || !game838ValidCsrf($this->session, isset($data['csrfToken']) ? $data['csrfToken'] : null))
		return $response->withStatus(400)->write('Invalid form token.');
	if (!empty($this->session->stylistAccessToken))
		game838ApiRequest($this->get('settings'), '/api/accounting/stylist/logout', 'POST', null,
			$this->session->stylistAccessToken, false);
	$merchantId = isset($this->session->stylistMerchantId) ? $this->session->stylistMerchantId : '';
	unset($this->session->stylistAccessToken, $this->session->stylistDisplayName);
	session_regenerate_id(true);
	return $response->withRedirect('/stylist/login?merchantId=' . rawurlencode($merchantId), 303);
});

$app->get('/stylist/accounts', function (Request $request, Response $response, array $args) {
	$settings = $this->get('settings');
	if (!game838OwnerSession($settings, $this->session))
		return $response->withStatus(401)->write('Merchant owner login required.');
	$result = game838OwnerApiRequest($settings, $this->session,
		'/api/accounting/stylist/accounts?merchantId=' . rawurlencode($this->session->mid), 'GET', null);
	$accounts = $result['status'] === 200 ? json_decode($result['body'], true) : null;
	return $this->renderer->render($response, 'stylist-accounts.php', array(
		'csrfToken' => game838CsrfToken($this->session), 'merchantId' => $this->session->mid,
		'accounts' => is_array($accounts) ? $accounts : null,
		'employees' => game838CloverEmployees($settings, $this->session, $this->logger),
		'errorMessage' => $result['status'] === 200 ? null : 'Unable to load accounts. API status ' . (int) $result['status'] . '.'
	));
});

$app->post('/stylist/accounts', function (Request $request, Response $response, array $args) {
	$settings = $this->get('settings');
	if (!game838OwnerSession($settings, $this->session) || !game838SameOrigin($request))
		return $response->withStatus(403)->write('Merchant owner session required.');
	$data = $request->getParsedBody();
	if (!is_array($data) || !game838ValidCsrf($this->session, isset($data['csrfToken']) ? $data['csrfToken'] : null))
		return $response->withStatus(400)->write('Invalid form token.');
	foreach (array('employeeId', 'username', 'password') as $field) {
		if (!isset($data[$field]) || !is_string($data[$field]) || trim($data[$field]) === '')
			return $response->withStatus(400)->write('Employee ID, username, and password are required.');
	}
	$displayName = isset($data['displayName']) ? trim($data['displayName']) : '';
	if ($displayName === '') {
		$employees = game838CloverEmployees($settings, $this->session, $this->logger);
		$employeeId = trim($data['employeeId']);
		$displayName = isset($employees[$employeeId]) ? $employees[$employeeId] : '';
	}
	$result = game838OwnerApiRequest($settings, $this->session, '/api/accounting/stylist/accounts', 'POST', array(
		'MerchantId' => $this->session->mid, 'EmployeeId' => trim($data['employeeId']),
		'DisplayName' => $displayName,
		'Username' => trim($data['username']), 'Password' => $data['password'],
		'IsActive' => isset($data['isActive']) && $data['isActive'] === '1'
	));
	if ($result['status'] >= 200 && $result['status'] < 300)
		return $response->withRedirect('/stylist/accounts', 303);
	return $response->withStatus($result['status'])->write('Unable to save the account. API status ' . (int) $result['status'] . '.');
});

$app->post('/stylist/accounts/status', function (Request $request, Response $response, array $args) {
	$settings = $this->get('settings');
	if (!game838OwnerSession($settings, $this->session) || !game838SameOrigin($request))
		return $response->withStatus(403)->write('Merchant owner session required.');
	$data = $request->getParsedBody();
	if (!is_array($data) || !game838ValidCsrf($this->session, isset($data['csrfToken']) ? $data['csrfToken'] : null) ||
		!isset($data['employeeId'], $data['isActive']) || !in_array($data['isActive'], array('0', '1'), true))
		return $response->withStatus(400)->write('Invalid account status request.');
	$result = game838OwnerApiRequest($settings, $this->session, '/api/accounting/stylist/accounts/status', 'PUT', array(
		'MerchantId' => $this->session->mid, 'EmployeeId' => $data['employeeId'], 'IsActive' => $data['isActive'] === '1'
	));
	if ($result['status'] >= 200 && $result['status'] < 300)
		return $response->withRedirect('/stylist/accounts', 303);
	return $response->withStatus($result['status'])->write('Unable to update account status. API status ' . (int) $result['status'] . '.');
});

function game838ContactFormData($data)
{
	$form = array();
	foreach (array('contactName', 'email', 'topic', 'message') as $field)
		$form[$field] = is_array($data) && isset($data[$field]) && is_string($data[$field]) ? trim($data[$field]) : '';
	return $form;
}

function game838RenderContactSupport($renderer, $response, $session, $form, $errorMessage, $successMessage)
{
	return $renderer->render($response, 'contact-support.php', array(
		'csrfToken' => game838CsrfToken($session), 'merchantId' => $session->mid,
		'form' => $form, 'errorMessage' => $errorMessage, 'successMessage' => $successMessage
	));
}

$app->get('/contact-support', function (Request $request, Response $response, array $args) {
	$settings = $this->get('settings');
	if (!game838OwnerSession($settings, $this->session))
		return $response->withStatus(401)->write('Merchant session required.');
	return game838RenderContactSupport($this->renderer, $response, $this->session,
		array('contactName' => '', 'email' => '', 'topic' => 'support', 'message' => ''), null, null);
});

$app->post('/contact-support', function (Request $request, Response $response, array $args) {
	$settings = $this->get('settings');
	if (!game838OwnerSession($settings, $this->session) || !game838SameOrigin($request))
		return $response->withStatus(403)->write('Merchant session required.');
	$data = $request->getParsedBody();
	$form = game838ContactFormData($data);
	if (!is_array($data) || !game838ValidCsrf($this->session, isset($data['csrfToken']) ? $data['csrfToken'] : null))
		return game838RenderContactSupport($this->renderer, $response->withStatus(400), $this->session,
			$form, 'Invalid form token. Reload the page and try again.', null);
	if (isset($data['website']) && trim((string) $data['website']) !== '')
		return game838RenderContactSupport($this->renderer, $response->withStatus(400), $this->session,
			$form, 'Unable to submit the message.', null);
	$topics = array('support', 'feature', 'feedback', 'other');
	if ($form['contactName'] === '' || strlen($form['contactName']) > 120 ||
		strlen($form['email']) > 254 || !filter_var($form['email'], FILTER_VALIDATE_EMAIL) ||
		!in_array($form['topic'], $topics, true) || strlen($form['message']) < 20 || strlen($form['message']) > 4000)
		return game838RenderContactSupport($this->renderer, $response->withStatus(400), $this->session,
			$form, 'Enter a valid name, email, reason, and a message between 20 and 4,000 characters.', null);

	$now = time();
	$attempts = isset($this->session->contactSupportAttempts) ? $this->session->contactSupportAttempts : array();
	if (!is_array($attempts))
		$attempts = array();
	$attempts = array_values(array_filter($attempts, function ($attempt) use ($now) {
		return is_int($attempt) && $attempt > $now - 900;
	}));
	if (count($attempts) >= 3)
		return game838RenderContactSupport($this->renderer, $response->withStatus(429), $this->session,
			$form, 'Too many messages were submitted. Please wait 15 minutes and try again.', null);
	$attempts[] = $now;
	$this->session->contactSupportAttempts = $attempts;

	$subjectNames = array('support' => 'Support request', 'feature' => 'Feature request',
		'feedback' => 'Product feedback', 'other' => 'Merchant inquiry');
	$subject = '[Smart Reporting] ' . $subjectNames[$form['topic']];
	$body = "Merchant ID: " . $this->session->mid . "\n" .
		"Name: " . str_replace(array("\r", "\n"), ' ', $form['contactName']) . "\n" .
		"Email: " . $form['email'] . "\n" .
		"Reason: " . $subjectNames[$form['topic']] . "\n\n" . $form['message'] . "\n";
	if (!empty($settings['testMode'])) {
		$this->logger->info('Local test contact form accepted for merchant ' . $this->session->mid . '; no email sent.');
		return game838RenderContactSupport($this->renderer, $response, $this->session,
			array('contactName' => '', 'email' => '', 'topic' => 'support', 'message' => ''), null,
			'Your local test message was accepted. No real email was sent.');
	}
	$headers = "From: Smart Reporting <no-reply@game838.com>\r\n" .
		"Reply-To: " . str_replace(array("\r", "\n"), '', $form['email']) . "\r\n" .
		"MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nX-Mailer: PHP/" . PHP_VERSION;
	if (!mail('support@game838.com', $subject, $body, $headers)) {
		$this->logger->error('Contact support email failed for merchant ' . $this->session->mid . '.');
		return game838RenderContactSupport($this->renderer, $response->withStatus(502), $this->session,
			$form, 'We could not send your message. Please try again or email support@game838.com directly.', null);
	}
	$this->logger->info('Contact support email sent for merchant ' . $this->session->mid . '.');
	return game838RenderContactSupport($this->renderer, $response, $this->session,
		array('contactName' => '', 'email' => '', 'topic' => 'support', 'message' => ''), null,
		'Your message was sent to support@game838.com. Thank you.');
});

$app->post('/owner-api/weeklyreport', function (Request $request, Response $response, array $args) {
	$settings = $this->get('settings');
	if (!game838OwnerSession($settings, $this->session) ||
		!game838ValidCsrf($this->session, $request->getHeaderLine('X-CSRF-Token')))
		return $response->withStatus(403)->write('Merchant owner session required.');
	$data = json_decode((string) $request->getBody(), true);
	if (!is_array($data) || !isset($data['FromDate']) || !is_string($data['FromDate']) ||
		!preg_match('/\A\d{4}-\d{2}-\d{2}\z/', $data['FromDate']))
		return $response->withStatus(400)->write('Invalid report date.');
	$payload = array('FromDate' => $data['FromDate'], 'Login' => array(
		'MerchantId' => $this->session->mid,
		'AccessToken' => game838LocalTestOwner($settings, $this->session)
			? 'local-test-only-not-a-clover-token' : $this->session->access_token
	));
	$result = game838OwnerApiRequest($settings, $this->session, '/api/accounting/weeklyreport', 'POST', $payload);
	$response->getBody()->write($result['body']);
	return $response->withStatus($result['status'])->withHeader('Content-Type', 'application/json');
});
