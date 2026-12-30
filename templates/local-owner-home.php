<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Smart Reporting local test</title>
	<link rel="stylesheet" href="/bower_components/bootstrap/dist/css/bootstrap.min.css">
	<script src="/bower_components/jquery/dist/jquery.min.js"></script>
	<script src="/bower_components/moment/min/moment-with-locales.min.js"></script>
	<script>
		var apibaseurl = '/owner-api';
		var merchantinfo = {mid: '', oauth: ''};
		var localReportCsrfToken = <?php echo json_encode($csrfToken); ?>;
	</script>
	<script src="/assets/js/UI/salon.js"></script>
</head>
<body>
	<div class="container">
		<div class="alert alert-warning">LOCAL TEST ONLY — simulated owner, no Clover authentication. Test merchant: <strong><?php echo htmlspecialchars($merchantId, ENT_QUOTES, 'UTF-8'); ?></strong></div>
		<p><a href="/stylist/accounts">Stylist Accounts</a> | <a href="/stylist/login?merchantId=<?php echo rawurlencode($merchantId); ?>">Stylist login</a> | <a href="/contact-support">Contact Us</a></p>
		<p><a href="#" class="staffreport">Owner weekly report</a></p>
		<div class="content-container"></div>
	</div>
	<script>
		$(function () { $('a.staffreport').trigger('click'); });
	</script>
</body>
</html>
