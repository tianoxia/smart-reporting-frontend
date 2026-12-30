<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Smart Reporting</title>
	<link rel="stylesheet" href="/bower_components/bootstrap/dist/css/bootstrap.min.css">
</head>
<body>
	<main class="container" style="max-width:520px;margin:2em auto">
		<h1>Smart Reporting</h1>
		<?php if (!empty($errorMessage)) { ?>
			<div class="alert alert-danger" role="alert"><?php echo htmlspecialchars($errorMessage, ENT_QUOTES, 'UTF-8'); ?></div>
		<?php } ?>
		<?php if (!empty($merchantId)) { ?>
			<form method="post" action="/stylist/login" autocomplete="on">
				<input type="hidden" name="csrfToken" value="<?php echo htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8'); ?>">
				<input type="hidden" name="merchantId" value="<?php echo htmlspecialchars($merchantId, ENT_QUOTES, 'UTF-8'); ?>">
				<div class="form-group"><label for="username">Username</label><input class="form-control" id="username" name="username" maxlength="128" autocomplete="username" required></div>
				<div class="form-group"><label for="password">Password</label><input class="form-control" id="password" name="password" type="password" maxlength="256" autocomplete="current-password" required></div>
				<button class="btn btn-primary" type="submit">Sign in</button>
			</form>
		<?php } ?>
	</main>
</body>
</html>
