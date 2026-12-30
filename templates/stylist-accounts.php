<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Manage stylist accounts</title>
	<link rel="stylesheet" href="/bower_components/bootstrap/dist/css/bootstrap.min.css">
	<style>
		body { background: #f3f6f7; color: #263238; }
		.accounts-card { max-width: 900px; margin: 3em auto; padding: 2.5em; background: #fff; border: 1px solid #e3e9eb; border-radius: 12px; box-shadow: 0 8px 28px rgba(31, 55, 66, .08); }
		.accounts-card h1 { margin-top: 0; font-size: 2em; }
		.accounts-card h2 { margin: 1.5em 0 .5em; color: #245f52; font-size: 1.5em; }
		.back-link { display: inline-block; margin-bottom: 1.5em; color: #287c68; font-weight: 600; }
		.share-panel { margin: 1.5em 0 2em; padding: 1.2em 1.5em; background: #edf7f4; border-left: 4px solid #31977b; border-radius: 6px; }
		.share-panel a { color: #245f52; font-weight: 600; }
		.accounts-card .table > thead > tr > th { border-bottom: 2px solid #d5e9e2; color: #245f52; }
		.accounts-card .table > tbody > tr > td { vertical-align: middle; }
		.accounts-card .table form { margin: 0; }
		.accounts-card .btn-primary { background: #287c68; border-color: #245f52; }
		.accounts-card .btn-primary:hover, .accounts-card .btn-primary:focus { background: #245f52; }
		@media (max-width: 600px) { .accounts-card { margin: 1em auto; padding: 1.4em; border-radius: 8px; } }
	</style>
</head>
<body>
	<main class="container accounts-card">
		<p><a class="back-link" href="/">&larr; Back to Smart Reporting</a></p>
		<h1>Stylist accounts</h1>
		<div class="share-panel"><a href="/stylist/login?merchantId=<?php echo rawurlencode($merchantId); ?>">Stylist sign-in link</a> &ndash; share this link with your stylists.</div>
		<?php if (!empty($errorMessage)) { ?><div class="alert alert-danger" role="alert"><?php echo htmlspecialchars($errorMessage, ENT_QUOTES, 'UTF-8'); ?></div><?php } ?>
		<?php if (is_array($accounts)) { ?>
			<?php if (count($accounts) === 0) { ?><p>No stylist accounts have been created.</p><?php } else { ?>
				<div class="table-responsive"><table class="table table-striped">
					<thead><tr><th>Employee ID</th><th>Name</th><th>Username</th><th>Status</th><th></th></tr></thead><tbody>
					<?php foreach ($accounts as $account) { ?>
						<tr>
							<td><?php echo htmlspecialchars($account['employeeId'], ENT_QUOTES, 'UTF-8'); ?></td>
							<td><?php echo htmlspecialchars(isset($account['displayName']) ? $account['displayName'] : '', ENT_QUOTES, 'UTF-8'); ?></td>
							<td><?php echo htmlspecialchars($account['username'], ENT_QUOTES, 'UTF-8'); ?></td>
							<td><span class="label <?php echo !empty($account['isActive']) ? 'label-success' : 'label-default'; ?>"><?php echo !empty($account['isActive']) ? 'Active' : 'Disabled'; ?></span></td>
							<td><form method="post" action="/stylist/accounts/status">
								<input type="hidden" name="csrfToken" value="<?php echo htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8'); ?>">
								<input type="hidden" name="employeeId" value="<?php echo htmlspecialchars($account['employeeId'], ENT_QUOTES, 'UTF-8'); ?>">
								<input type="hidden" name="isActive" value="<?php echo !empty($account['isActive']) ? '0' : '1'; ?>">
								<button class="btn btn-default" type="submit"><?php echo !empty($account['isActive']) ? 'Disable' : 'Enable'; ?></button>
							</form></td>
						</tr>
					<?php } ?>
					</tbody>
				</table></div>
			<?php } ?>
		<?php } ?>
		<h2>Create or update a stylist</h2>
		<p>Saving an existing employee resets their password and revokes their sessions.</p>
		<form method="post" action="/stylist/accounts" autocomplete="off">
			<input type="hidden" name="csrfToken" value="<?php echo htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8'); ?>">
			<?php if (!empty($employees)) { ?>
				<?php
				$existingIds = array();
				foreach (is_array($accounts) ? $accounts : array() as $account)
					$existingIds[$account['employeeId']] = true;
				$nameCounts = array_count_values($employees);
				?>
				<div class="form-group"><label for="employeeId">Employee</label>
					<select class="form-control" id="employeeId" name="employeeId" required>
						<option value="">Select an employee</option>
						<?php foreach ($employees as $id => $name) { ?>
							<option value="<?php echo htmlspecialchars($id, ENT_QUOTES, 'UTF-8'); ?>"><?php echo htmlspecialchars($name . ($nameCounts[$name] > 1 ? ' (' . $id . ')' : '') . (isset($existingIds[$id]) ? ' - has account' : ''), ENT_QUOTES, 'UTF-8'); ?></option>
						<?php } ?>
					</select>
				</div>
			<?php } else { ?>
				<div class="alert alert-info">The employee list could not be loaded. Enter the employee ID instead.</div>
				<div class="form-group"><label for="employeeId">Clover employee ID</label><input class="form-control" id="employeeId" name="employeeId" maxlength="50" required></div>
			<?php } ?>
			<div class="form-group"><label for="displayName">Display name (optional)</label><input class="form-control" id="displayName" name="displayName" maxlength="255"></div>
			<div class="form-group"><label for="username">Username</label><input class="form-control" id="username" name="username" maxlength="128" required></div>
			<div class="form-group"><label for="password">Temporary password (8–256 characters)</label><input class="form-control" id="password" name="password" type="password" minlength="8" maxlength="256" autocomplete="new-password" required></div>
			<div class="checkbox"><label><input type="checkbox" name="isActive" value="1" checked> Account active</label></div>
			<button class="btn btn-primary" type="submit">Save account</button>
		</form>
	</main>
</body>
</html>
