<?php
return [
	'settings' => [
		'isProduction' => false,
		'displayErrorDetails' => false,
		'addContentLengthHeader' => false,
		'apibaseUrl' => 'https://YOUR_API_HOST',
		'cloverProdUrl' => 'https://www.clover.com',
		'cloverSandBoxUrl' => 'https://sandbox.dev.clover.com',
		'appId' => 'YOUR_CLOVER_APP_ID',
		'sandboxAppId' => 'YOUR_SANDBOX_APP_ID',
		'appSecret' => 'YOUR_CLOVER_APP_SECRET',
		'sandboxAppSecret' => 'YOUR_SANDBOX_APP_SECRET',
		'db' => [
			'host' => 'YOUR_DB_HOST',
			'user' => 'YOUR_DB_USER',
			'pass' => 'YOUR_DB_PASSWORD',
			'dbname' => 'YOUR_DB_NAME'
		],
		'renderer' => [
			'template_path' => __DIR__ . '/../templates/',
		],
		'logger' => [
			'name' => 'slim-app',
			'path' => __DIR__ . '/../logs/app.log',
			'level' => \Monolog\Logger::DEBUG,
		],
	],
];
