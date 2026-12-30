<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Local owner test</title>
</head>
<body>
	<h1>Local test only</h1>
	<p>This simulates a merchant owner and does not authenticate with Clover. Use a merchant ID in your non-production database only.</p>
	<form method="post" action="/test/owner">
		<input type="hidden" name="csrfToken" value="<?php echo htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8'); ?>">
		<label>Test merchant ID <input name="merchantId" maxlength="50" pattern="[A-Za-z0-9_-]+" required></label>
		<button type="submit">Continue as owner</button>
	</form>
</body>
</html>
