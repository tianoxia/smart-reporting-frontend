<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Contact Smart Reporting Support</title>
	<link rel="stylesheet" href="/bower_components/bootstrap/dist/css/bootstrap.min.css">
	<style>
		body { background: #f3f6f7; color: #263238; }
		.contact-card { max-width: 760px; margin: 3em auto; padding: 2.5em; background: #fff; border: 1px solid #e3e9eb; border-radius: 12px; box-shadow: 0 8px 28px rgba(31, 55, 66, .08); }
		.back-link { display: inline-block; margin-bottom: 1.5em; color: #287c68; font-weight: 600; }
		.promo-panel { margin: 1.5em 0 2em; padding: 1.5em; background: #edf7f4; border-left: 4px solid #31977b; border-radius: 6px; }
		.promo-panel h2 { margin: 0 0 .55em; color: #245f52; font-size: 1.5em; }
		.promo-panel p { margin: 0; line-height: 1.6; }
		.topic-list { margin-top: 1em; }
		.topic-list span { display: inline-block; margin: .25em .25em .1em 0; padding: .35em .7em; color: #286c5d; background: #fff; border: 1px solid #d5e9e2; border-radius: 20px; font-size: .9em; }
		.contact-card h1 { margin-top: 0; font-size: 2em; }
		@media (max-width: 600px) { .contact-card { margin: 1em auto; padding: 1.4em; border-radius: 8px; } }
	</style>
</head>
<body>
	<main class="container contact-card">
		<p><a class="back-link" href="/">&larr; Back to Smart Reporting</a></p>
		<h1>Contact Smart Reporting Support</h1>
		<section class="promo-panel" aria-labelledby="customization-heading">
			<h2 id="customization-heading">Customized for your business</h2>
			<p>Need something specific? Let’s discuss reports and features tailored to your needs. <strong>Contact us to get started.</strong></p>
			<div class="topic-list" aria-label="Areas we can discuss">
				<span>Payments</span><span>Customers</span><span>Employees</span><span>Orders</span><span>Inventory</span><span>eCommerce</span><span>Multi-location</span>
			</div>
		</section>
		<?php if (!empty($successMessage)) { ?><div class="alert alert-success" role="status"><?php echo htmlspecialchars($successMessage, ENT_QUOTES, 'UTF-8'); ?></div><?php } ?>
		<?php if (!empty($errorMessage)) { ?><div class="alert alert-danger" role="alert"><?php echo htmlspecialchars($errorMessage, ENT_QUOTES, 'UTF-8'); ?></div><?php } ?>
		<form method="post" action="/contact-support" autocomplete="on">
			<input type="hidden" name="csrfToken" value="<?php echo htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8'); ?>">
			<div style="position:absolute;left:-10000px" aria-hidden="true">
				<label>Leave this field empty <input name="website" tabindex="-1" autocomplete="off"></label>
			</div>
			<div class="form-group">
				<label for="contactName">Name</label>
				<input class="form-control" id="contactName" name="contactName" maxlength="120" value="<?php echo htmlspecialchars(isset($form['contactName']) ? $form['contactName'] : '', ENT_QUOTES, 'UTF-8'); ?>" autocomplete="name" required>
			</div>
			<div class="form-group">
				<label for="email">Email</label>
				<input class="form-control" id="email" name="email" type="email" maxlength="254" value="<?php echo htmlspecialchars(isset($form['email']) ? $form['email'] : '', ENT_QUOTES, 'UTF-8'); ?>" autocomplete="email" required>
			</div>
			<div class="form-group">
				<label for="topic">Reason for contact</label>
				<select class="form-control" id="topic" name="topic" required>
					<?php $selectedTopic = isset($form['topic']) ? $form['topic'] : ''; ?>
					<option value="support"<?php echo $selectedTopic === 'support' ? ' selected' : ''; ?>>Support</option>
					<option value="feature"<?php echo $selectedTopic === 'feature' ? ' selected' : ''; ?>>Feature request</option>
					<option value="feedback"<?php echo $selectedTopic === 'feedback' ? ' selected' : ''; ?>>Feedback</option>
					<option value="other"<?php echo $selectedTopic === 'other' ? ' selected' : ''; ?>>Other</option>
				</select>
			</div>
			<div class="form-group">
				<label for="message">Message</label>
				<textarea class="form-control" id="message" name="message" rows="7" minlength="20" maxlength="4000" required><?php echo htmlspecialchars(isset($form['message']) ? $form['message'] : '', ENT_QUOTES, 'UTF-8'); ?></textarea>
			</div>
			<p class="help-block">Please do not include passwords, Clover tokens, card details, or other secrets.</p>
			<button class="btn btn-primary" type="submit">Send message</button>
		</form>
	</main>
</body>
</html>
