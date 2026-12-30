<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>My sales report</title>
	<link rel="stylesheet" href="/bower_components/bootstrap/dist/css/bootstrap.min.css">
	<style>
		.report-header { display:flex; align-items:flex-start; justify-content:space-between; gap:1em; }
		.report-header h1 { flex:1; }
		.report-header form { flex-shrink:0; margin-top:20px; }
		@media (max-width:480px) { .report-header h1 { font-size:28px; } }
		@media print { .no-print { display:none; } }
	</style>
</head>
<body>
	<main class="container" style="max-width:1000px;margin:2em auto">
		<div class="report-header">
			<h1>My sales report — <?php echo htmlspecialchars($displayName, ENT_QUOTES, 'UTF-8'); ?></h1>
			<form class="no-print" method="post" action="/stylist/logout">
				<input type="hidden" name="csrfToken" value="<?php echo htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8'); ?>">
				<button class="btn btn-default" type="submit">Sign out</button>
			</form>
		</div>
		<form class="form-inline no-print" method="get" action="/stylist/report">
			<label for="reportDate">Week-to-date through</label>
			<input class="form-control" id="reportDate" type="date" name="date" value="<?php echo htmlspecialchars($reportDate, ENT_QUOTES, 'UTF-8'); ?>">
			<button class="btn btn-primary" type="submit">View</button>
			<button class="btn btn-default" type="button" onclick="window.print()">Print report</button>
		</form>
		<p>Week: <?php echo date('m/d/Y', strtotime(substr($report['fromDate'], 0, 10))); ?> – <?php echo date('m/d/Y', strtotime(substr($report['toDate'], 0, 10))); ?></p>
		<div class="table-responsive"><table class="table table-striped table-condensed">
			<thead class="bg-success"><tr><th>Date</th><th>Sales</th><th>Cash</th><th>Card</th><th>Retail</th><th>Tips</th><th>Fees</th></tr></thead>
			<tbody>
			<?php foreach ($report['dailyReports'] as $day) { ?>
				<tr>
					<td><?php echo sprintf('%02d/%02d/%04d', $day['month'], $day['day'], $day['year']); ?></td>
					<?php foreach (array('salesTotal', 'cashTotal', 'cardTotal', 'retailTotal', 'tipTotal', 'feeTotal') as $field) { ?>
						<td>$<?php echo number_format(isset($day[$field]) ? (float) $day[$field] : 0, 2); ?></td>
					<?php } ?>
				</tr>
			<?php } ?>
				<tr class="bg-info"><td><strong>Week Total</strong></td>
					<?php foreach (array('weekSalesTotal', 'weekCashTotal', 'weekCardTotal', 'weekRetailTotal', 'weekTipTotal', 'weekFeeTotal') as $field) { ?>
						<td><strong>$<?php echo number_format(isset($report[$field]) ? (float) $report[$field] : 0, 2); ?></strong></td>
					<?php } ?>
				</tr>
			</tbody>
		</table></div>
	</main>
</body>
</html>
