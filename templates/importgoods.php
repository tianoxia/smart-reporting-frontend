<!DOCTYPE html>
<html>
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta http-equiv="X-UA-Compatible" content="IE=edge" />
	<title>Accounting Utility</title>
	<!--<link href="https://www.jqueryscript.net/css/jquerysctipttop.css" rel="stylesheet" type="text/css">-->
	<link rel="stylesheet" href="bower_components/bootstrap/dist/css/bootstrap.min.css">
	<link rel="stylesheet" href="bower_components/bootstrap-table/dist/bootstrap-table.min.css" type="text/css">
	<link rel="stylesheet" href="bower_components/bootstrap-select/dist/css/bootstrap-select.min.css">
	<link rel="shortcut icon" href="favicon.ico">
	<link rel="stylesheet" type="text/css" href="assets/css/nav-resp.css?v=1.0.2">
	<link rel="stylesheet" type="text/css" href="assets/css/styles.css?v=1.1.0">
	<link rel="stylesheet" href="https://use.fontawesome.com/releases/v5.5.0/css/all.css" crossorigin="anonymous">
	<link rel="stylesheet" href="bower_components/font-awesome/css/font-awesome.min.css" />
	<link href="bower_components/eonasdan-bootstrap-datetimepicker/build/css/bootstrap-datetimepicker.min.css" rel="stylesheet">
	<link href="fileupload/css/fileinput.min.css" media="all" rel="stylesheet" type="text/css"/>    
	<link href="fileupload/themes/explorer-fas/theme.min.css" media="all" rel="stylesheet" type="text/css"/>
	<style>
		.smart-home { max-width: 860px; margin: 2em auto; padding: 2.5em; background: #fff; border: 1px solid #e3e9eb; border-radius: 12px; box-shadow: 0 8px 28px rgba(31, 55, 66, .08); color: #263238; }
		.smart-home h1 { margin: 0 0 .6em; color: #245f52; font-size: 2em; }
		.smart-home p { line-height: 1.65; }
		.smart-home-features { margin: 1.5em 0; padding: 1.3em 1.5em; background: #edf7f4; border-left: 4px solid #31977b; border-radius: 6px; }
		.smart-home-features p:last-child { margin-bottom: 0; }
		.smart-home a { color: #287c68; font-weight: 600; }
		@media (max-width: 600px) { .smart-home { margin: 1em auto; padding: 1.4em; border-radius: 8px; } }
	</style>
	<script type="text/javascript">
		function preventBack(){ window.history.forward(); }
		setTimeout("preventBack()", 0);
		window.onunload = function () { null };
		var apibaseurl = "<?php echo $_POST['apibaseurl']; ?>";
		var merchantinfo = {mid:"<?php echo $_SESSION['mid']; ?>", oauth:"<?php echo $_SESSION['oauth']; ?>"};
		var localReportCsrfToken = "<?php echo isset($_POST['reportCsrfToken']) ? htmlspecialchars($_POST['reportCsrfToken'], ENT_QUOTES, 'UTF-8') : ''; ?>";
		var is_report_enabled = "<?php  echo (((isset($_POST['tabs']) && in_array('report', $_POST['tabs'], true)) || $_SESSION['mid'] == 'N3SFDS82P9J81')? true : false); ?>";
		var is_oldreport_enabled = "<?php  echo (((isset($_POST['tabs']) && in_array('oldreport', $_POST['tabs'], true)) || $_SESSION['mid'] == 'N3SFDS82P9J81')? true : false); ?>";
		var is_inventory_enabled = "<?php  echo (((isset($_POST['tabs']) && in_array('inventory', $_POST['tabs'], true)) || $_SESSION['mid'] == 'N3SFDS82P9J81')? true : false); ?>";
		var is_oldinventory_enabled = "<?php  echo (((isset($_POST['tabs']) && in_array('oldinventory', $_POST['tabs'], true)) || $_SESSION['mid'] == 'N3SFDS82P9J81')? true : false); ?>";
	</script>
</head>
<body>
	<header id="header">
		<nav id="main-navbar">
		  <div class="container menu-container">
			<div class="navigation-header">
			  <a href="#" class="burger-icon toggle-navbar burger-right">
				<span></span><span></span><span></span>
			  </a>
			  <a class="navigation-brand" rel="home" href="#"><img id="banner" src="assets/logo/game838.png" title="Game838 Inc." style="max-width:150px; max-height:40px; margin-right: 10px;"></a>
			</div>
		  <ul class="navbar navigation-nav menu pull-left" id="navbar">
			<li><a href="/" id="home-link">Home</a></li>
			<?php if (in_array('vendor', $_POST["tabs"], true) || $_SESSION['mid'] == 'N3SFDS82P9J81') { ?>
			<li class="dropdown">
			  <a class="dropdown-toggle" href="#">Vendor<span class="caret"></span></a>
			  <ul class="dropdown-menu vendor">
			  </ul>
			</li>
			<?php } ?>
			<?php if (in_array('category', $_POST["tabs"], true) || $_SESSION['mid'] == 'N3SFDS82P9J81') { ?>
			<li class="dropdown">
			  <a class="dropdown-toggle" href="#">Category<span class="caret"></span></a>
			  <ul class="dropdown-menu category">
			  </ul>
			</li>
			<?php } ?>
			<?php //if (in_array('inventory', $_POST["tabs"], true)) { ?>
			<li class="dropdown">			  
			  <a class="dropdown-toggle" href="#">Inventory<span class="caret"></span></a>
			  <ul class="dropdown-menu inventory">
				<li><a href="#trackstock">Inventory Search | Add | Update</a></li>
				<li><a href="#calculatestock">Calculate Inventory Usage</a></li>
			  </ul>
			</li>
			<?php //} ?>
			<?php if (in_array('invoice', $_POST["tabs"], true) || $_SESSION['mid'] == 'N3SFDS82P9J81') { ?>
			<li class="dropdown">
				<a class="dropdown-toggle" href="#">Invoice<span class="caret"></span></a>
				<ul class="dropdown-menu invoice">
					<?php if ($_SESSION['mid'] == 'N3SFDS82P9J81') { ?>
					<li><a href="#search_add_invoice">Create | Search Invoice</a></li>
					<?php } ?>
					<li><a href="#import_invoice">Import Invoice File</a></li>
					<li><a href="#load_invoice">Load Invoice to Clover</a></li>
				</ul>
			</li>
			<?php } ?>
			<?php if (in_array('cashlog', $_POST["tabs"], true) || $_SESSION['mid'] == 'N3SFDS82P9J81') { ?>
			<li><a href="#" class="cashlog">Cash Log</a></li>
			<?php } ?>
			<?php if (in_array('revenue', $_POST["tabs"], true)) { ?>
			<li><a href="#" class="revenue">Revenue</a></li>
			<?php } ?>
			<?php if (in_array('expense', $_POST["tabs"], true) || $_SESSION['mid'] == 'N3SFDS82P9J81') { ?>
			<li class="dropdown">
			  <a class="dropdown-toggle" href="#">Expense<span class="caret"></span></a>
			  <ul class="dropdown-menu expensetype">
			  </ul>
			</li>
			<?php } ?>
			<?php //if (in_array('report', $_POST["tabs"], true)) { ?>
			<li><a href="#" class="report">Report</a></li>
			<?php //} ?>
			<?php if (in_array('staffreport', $_POST["tabs"], true)) { ?>
			<li><a href="#" class="staffreport">Staff Report</a></li>
			<?php } ?>
			<li><a href="/stylist/accounts">Stylist Accounts</a></li>
			<li><a href="/contact-support">Contact Us</a></li>
			<!--<li class="col-lg-push-4 col-md-push-2 logout"><a href="#"><span class="glyphicon glyphicon-log-out"></span> Logout</a></li>-->
		  </ul>
		  </div>
		</nav>
	</header>
	<div class="container content-container">
	<!--<div class="alert alert-warning alert-dismissible" role="alert">
		<a href="#" class="close" data-dismiss="alert" aria-label="close">&times;</a>
    	If you recently experienced intermittent access issues, please be aware that we are upgrading our security system and appreciate your understanding!
    </div>-->
	<!-- <div class="alert alert-warning">
      <strong>Warning!</strong> Our site faced an issue, we diligently worked to resolve this issue at this moment. Thanks for your patience!!
    </div> -->
	  <section class="smart-home">
		<h1>Smarter insights for your business</h1>
		<p>Stay connected to your business wherever you are. With Smart Reporting, explore sales and inventory information, review employee reports, and access historical summaries from your computer or phone.</p>
		<div class="smart-home-features">
		  <p>Need insights into <strong>customers, orders, payroll, or other areas</strong>? <a href="/contact-support">Contact us</a> to discuss reports and features tailored to your business.</p>
		</div>
		<p>Integrated with Clover POS, Smart Reporting helps bring your business information together&mdash;so you can save time and make informed decisions.</p>
		<p><a href="//www.clover.com/appmarket/apps/GACX2H5FFE7AP"><img src="//www.clover.com/assets/images/clover-app-market-button.svg" alt="Find us on the Clover App Market" /></a></p>
	  </section>
	</div>
	<footer class="page-footer font-small blue">
	  <div class="text-center">
		<?php if (in_array('privacy', $_POST["tabs"], true)) { ?><a href="#" class="privacy">Privacy</a><?php } ?>
		<?php if (in_array('privacy', $_POST["tabs"], true) && in_array('terms', $_POST["tabs"], true)) { ?> &nbsp;|&nbsp; <?php } ?>
		<?php if (in_array('terms', $_POST["tabs"], true)) { ?><a href="#" class="terms">Terms</a><?php } ?>
	  </div>
	  <div class="footer-copyright text-center py-3">&copy; <span class="copyright-yr"></span> Copyright Game838 Inc.</div>
	</footer>
	<script src="bower_components/chart.js/dist/Chart.min.js"></script>
	<script src="bower_components/hammerjs/hammer.min.js"></script>
	<script src="bower_components/chartjs-plugin-zoom/dist/chartjs-plugin-zoom.min.js"></script>
	<script src="bower_components/jquery/dist/jquery.min.js"></script>
	<script src="bower_components/bootstrap/dist/js/bootstrap.min.js"></script>
	<script src="bower_components/bootstrap-select/dist/js/bootstrap-select.min.js"></script>
	<script src="bower_components/bootstrap-table/dist/bootstrap-table.js"></script>
	<script src="bower_components/bootstrap-table/dist/extensions/editable/bootstrap-table-editable.min.js"></script>
	<script src="assets/js/Common/bootstable.js?v=1.0.9"></script>
	<script src="assets/js/Common/jquery.tablesort.min.js"></script>
	<script src="assets/js/Common/jTableToCSV.js"></script>
	<script src="assets/js/Common/jquery.scannerdetection.compatibility.js"></script>
	<script src="assets/js/Common/jquery.scannerdetection.js"></script>
	<script src="bower_components/moment/min/moment-with-locales.min.js"></script>
	<script src="bower_components/eonasdan-bootstrap-datetimepicker/build/js/bootstrap-datetimepicker.min.js"></script>
	<script src="fileupload/js/plugins/piexif.min.js" type="text/javascript"></script>
    <script src="fileupload/js/plugins/sortable.min.js" type="text/javascript"></script>
    <script src="fileupload/js/fileinput.min.js" type="text/javascript"></script>
    <script src="fileupload/themes/fas/theme.min.js" type="text/javascript"></script>
    <script src="fileupload/themes/explorer-fas/theme.min.js" type="text/javascript"></script>
	<script src="assets/js/Validation/validation.js"></script>
	<script src="assets/js/UI/nav-resp.js"></script>
	<script src="bower_components/moment/min/moment-with-locales.min.js"></script>
	<script src="assets/js/Common/common.js?v=1.1.8"></script>
	<script src="assets/js/Routing/server.js?v=1.0.12"></script>
	<script src="assets/js/UI/goodsimport.js?v=1.11.13"></script>
	<script src="assets/js/UI/salon.js?v=1.0.12"></script>
	<script type="text/javascript">
(function () {
  var burger = document.querySelector('.burger-icon.toggle-navbar');
  var navbar = document.getElementById('navbar');
  var homeLink = document.getElementById('home-link');
  var content = document.querySelector('.content-container');
  var homeContent = content ? content.innerHTML : '';

  if (homeLink && content) {
    homeLink.addEventListener('click', function (e) {
      e.preventDefault();
      content.innerHTML = homeContent;
      content.style.display = '';
    });
  }

  function closeAllMenus() {
    if (burger) {
      burger.classList.remove('open');
    }
    if (navbar) {
      navbar.classList.remove('open');
      // Clear any inline display style set by jQuery/nav-resp.js on mobile
      if (window.innerWidth <= 992) {
        navbar.style.display = '';
      }
    }
    var openItems = document.querySelectorAll('#navbar .open');
    for (var i = 0; i < openItems.length; i++) {
      openItems[i].classList.remove('open');
    }
    var subMenus = document.querySelectorAll('#navbar .dropdown-menu');
    for (var j = 0; j < subMenus.length; j++) {
      subMenus[j].style.display = '';
    }
  }

  // 1. Toggle 3-bar burger menu on mobile/tablet (<= 992px)
  if (burger && navbar) {
    burger.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var isOpening = !navbar.classList.contains('open');
      closeAllMenus();
      if (isOpening) {
        burger.classList.add('open');
        navbar.classList.add('open');
      }
    }, true);
  }

  // 2. Handle dropdown toggles & menu item clicks across ALL screen sizes
  if (navbar) {
    navbar.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link) return;

      // Parent dropdown header (Vendor, Category, Inventory, Invoice, Expense)
      if (
          link.classList.contains('dropdown-toggle') &&
          link.parentElement.classList.contains('dropdown') &&
          link.parentElement.parentElement === navbar
        ) {
        return;
      }

      // Actual destination link clicked: let app's handler run first, then collapse menu
      setTimeout(closeAllMenus, 50);
    }, false);
  }

  // 3. Close menus when clicking outside #header
  document.addEventListener('click', function (e) {
    var header = document.getElementById('header');
    if (header && !header.contains(e.target)) {
      closeAllMenus();
    }
  });
})();
</script>
</body>
</html>