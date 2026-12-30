<?php

use Slim\Http\Request;
use Slim\Http\Response;

if ($container->get('settings')['isProduction'])
{
    $_ENV['clover_base_url'] = $container->get('settings')['cloverProdUrl'];
}
else
    $_ENV['clover_base_url'] = $container->get('settings')['cloverSandBoxUrl'];
    if (!isset($_ENV['client_id']))
    {
        if ($container->get('settings')['isProduction'])
            $_ENV['client_id']=$container->get('settings')['appId']; //production
            else
                $_ENV['client_id']=$container->get('settings')['sandboxAppId']; //sandbox --App Id
                
    }
    
    if (!isset($_ENV['app_secret']))
    {
        if ($container->get('settings')['isProduction'])
            $_ENV['app_secret'] = $container->get('settings')['appSecret']; //production
            else
                $_ENV['app_secret'] = $container->get('settings')['sandboxAppSecret']; //sandbox
    }
    // Routes
    $app->get('/', function (Request $request, Response $response, array $args) use ($app) {
        //If access token doesn't exist in session
        if(!isset($this->session->oauth) || !isset($this->session->mid)) {
            //Grab params from URL
            $params = $request->getParams();
            // If params to call OAuth exist, get access token
            if(array_key_exists("code", $params)) {
                $mid = $params["merchant_id"];
                $appSecret = $_ENV['app_secret']; // You'll find this in your app's settings page.
                $ch = curl_init();
                $vars = array(
                    '{$appId}'=> $params["client_id"],
                    '{$appSecret}'=> $appSecret,
                    '{$codeUrlParam}'=> $params['code']
                );
                $url = strtr($_ENV['clover_base_url'].'/oauth/token?client_id={$appId}&client_secret={$appSecret}&code={$codeUrlParam}', $vars);
                
                try {
                    //$ch = curl_init();
                    curl_setopt($ch, CURLOPT_URL, $url);
                    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
                    $result = curl_exec($ch);
                    $httpcode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
                    if ($httpcode == 200) {
                        $oauth = json_decode($result, true)['access_token'];
                        try{
                            //Store oauth/merchantId in session for 2 hrs. (in cookie)
                            $this->session->oauth = $oauth;
                            $this->session->mid = $mid;
                        }catch (Exception $e) {
                            print_r("failed to insert into session");
                        }
                    }else {
                        return $response->withRedirect($_ENV['clover_base_url']."/oauth/authorize?client_id=" . $_ENV['client_id'] . "&redirect_uri=https://game838.com", 301);
                    }
                } catch (HttpException $ex) {
                    echo $ex;
                } finally {
                    curl_close($ch);
                }
            }else {
                try{
                    $this->logger->info($response);
                    return $this->renderer->render($response, 'redirect.phtml', $args);
                }catch(Exception $e) {
                    print_r("Error, could not redirect to www.clover.com");
                }
            }
        }
        //$this->logger->info($args);
        $_POST['apibaseurl']=$this->get('settings')['apibaseUrl'];
        //$this->session->oauth = '1b9fd1e6-169b-f823-94f2-d1d49f2f808b';
        //$this->session->mid = 'SRVJN424PT2C1';
        $body = json_encode(array('OauthToken' => $this->session->oauth, 'MerchantId' => $this->session->mid));
        //$body = json_encode(array('OauthToken' => '1b9fd1e6-169b-f823-94f2-d1d49f2f808b', 'MerchantId' => 'SRVJN424PT2C1'));
        $url = $this->get('settings')['apibaseUrl'] . '/api/accounting/subscription';
        try {
            $curl = curl_init();
            curl_setopt($curl, CURLOPT_URL, $url);
            curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($curl,CURLOPT_POST, count($body));
            curl_setopt($curl, CURLOPT_POSTFIELDS, $body);
            curl_setopt($curl, CURLOPT_HTTPHEADER, array(
                'Content-Type: application/json'
            ));
            $result = curl_exec($curl);
            $httpcode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
            //$this->logger->info('Url::'.$url.'  Mid::'.$this->session->mid.'  Oauth::'.$this->session->oauth);
            if ($httpcode == 200) {
                $tab_list = [];
                $result_body = stripslashes(ltrim(rtrim($result,'"'),'"'));
                if ($result_body == "null")
                {
                    echo "invalid credential or session is expired";
                    return false;
                }
                $decode_output = json_decode($result_body);
                foreach ($decode_output as $key)
                {
                    switch ($key->FeatureName) {
                        case "inventory":
                            array_push($tab_list, $key->FeatureName);
                            break;
                        case "revenue":
                            array_push($tab_list, $key->FeatureName);
                            break;
                        case "privacy":
                            array_push($tab_list, $key->FeatureName);
                            break;
                        case "terms":
                            array_push($tab_list, $key->FeatureName);
                            break;
                        case "vendor":
                            if ($this->session->mid == 'SRVJN424PT2C1')
                                array_push($tab_list, $key->FeatureName);
                                break;
                        case "category":
                            if ($this->session->mid == 'SRVJN424PT2C1')
                                array_push($tab_list, $key->FeatureName);
                                break;
                        case "invoice":
                            if ($this->session->mid == 'SRVJN424PT2C1')
                                array_push($tab_list, $key->FeatureName);
                                break;
                        case "cashlog":
                            if ($this->session->mid == 'SRVJN424PT2C1')
                                array_push($tab_list, $key->FeatureName);
                                break;
                        case "expense":
                            array_push($tab_list, $key->FeatureName);
                            break;
                        case "report":
                            array_push($tab_list, $key->FeatureName);
                            break;
                        case "oldreport":
                            array_push($tab_list, $key->FeatureName);
                            break;
                        case "oldinventory":
                            array_push($tab_list, $key->FeatureName);
                            break;
                        default:
                            array_push($tab_list, array('privacy', 'terms'));
                    }
                }
                $_POST["tabs"] = $tab_list;
                //$this->logger->info(implode(" ",$tab_list));
            }
        } catch (HttpException $ex) {
            $this->logger->info($ex);
        } finally {
            curl_close($curl);
        }
        
        return $this->renderer->render($response, 'importgoods.php', $args);
    });
        
        $app->get('/redirect', function (Request $req, Response $resp, array $args) use ($app) {
            return $resp->withRedirect($_ENV['clover_base_url']."/oauth/authorize?client_id=" . $_ENV['client_id'] . "&redirect_uri=https://game838.com", 301);
        });
            /*
             $app->get('/orders', function (Request $req, Response $resp, array $args) use ($app) {
             $oauth = $this->session->oauth;
             $mid = $this->session->mid;
             $ch = curl_init();
             $url = 'https://api.clover.com:443/v3/merchants/' . $mid . '/orders';
             curl_setopt($ch, CURLOPT_URL, $url);
             curl_setopt($ch, CURLOPT_HTTPHEADER, array(
             'Authorization: Bearer ' . $oauth
             ));
             curl_exec($ch);
             });
             
             $app->get('/items', function (Request $req, Response $resp, array $args) use ($app) {
             $oauth = $this->session->oauth;
             $mid = $this->session->mid;
             $ch = curl_init();
             $url = 'https://api.clover.com:443/v3/merchants/' . $mid . '/items';
             curl_setopt($ch, CURLOPT_URL, $url);
             curl_setopt($ch, CURLOPT_HTTPHEADER, array(
             'Authorization: Bearer ' . $oauth
             ));
             curl_exec($ch);
             });
             
             $app->get('/employees', function (Request $req, Response $resp, array $args) use ($app) {
             $oauth = $this->session->oauth;
             $mid = $this->session->mid;
             $ch = curl_init();
             $url = 'https://api.clover.com:443/v3/merchants/' . $mid . '/employees';
             curl_setopt($ch, CURLOPT_URL, $url);
             curl_setopt($ch, CURLOPT_HTTPHEADER, array(
             'Authorization: Bearer ' . $oauth
             ));
             curl_exec($ch);
             });
             
             $app->get('/customers', function (Request $req, Response $resp, array $args) use ($app) {
             $oauth = $this->session->oauth;
             $mid = $this->session->mid;
             $ch = curl_init();
             $url = 'https://api.clover.com:443/v3/merchants/' . $mid . '/customers';
             curl_setopt($ch, CURLOPT_URL, $url);
             curl_setopt($ch, CURLOPT_HTTPHEADER, array(
             'Authorization: Bearer ' . $oauth
             ));
             curl_exec($ch);
             });
             
             $app->post('/orders', function (Request $request, Response $response) {
             $oauth = $this->session->oauth;
             $mid = $this->session->mid;
             $body = json_encode(array('state' => 'open'));
             $ch = curl_init();
             $url = 'https://api.clover.com:443/v3/merchants/' . $mid . '/orders';
             curl_setopt($ch, CURLOPT_URL, $url);
             curl_setopt($ch,CURLOPT_POST, count($body));
             curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
             curl_setopt($ch, CURLOPT_HTTPHEADER, array(
             'Authorization: Bearer ' . $oauth,
             'Content-Type: application/json'
             ));
             curl_exec($ch);
             });
             
             $app->post('/items', function (Request $request, Response $response) {
             $oauth = $this->session->oauth;
             $mid = $this->session->mid;
             $body = json_encode(array('name' => urlencode($_POST['name']), 'price' => urlencode(((Integer)$_POST['price'])*100)));
             $ch = curl_init();
             $url = 'https://api.clover.com:443/v3/merchants/' . $mid . '/items';
             curl_setopt($ch, CURLOPT_URL, $url);
             curl_setopt($ch,CURLOPT_POST, count($body));
             curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
             curl_setopt($ch, CURLOPT_HTTPHEADER, array(
             'Authorization: Bearer ' . $oauth,
             'Content-Type: application/json'
             ));
             curl_exec($ch);
             });
             
             $app->post('/employees', function (Request $request, Response $response) {
             $oauth = $this->session->oauth;
             $mid = $this->session->mid;
             $body = json_encode(array('name' => urlencode($_POST['name'])));
             $ch = curl_init();
             $url = 'https://api.clover.com:443/v3/merchants/' . $mid . '/employees';
             curl_setopt($ch, CURLOPT_URL, $url);
             curl_setopt($ch,CURLOPT_POST, count($body));
             curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
             curl_setopt($ch, CURLOPT_HTTPHEADER, array(
             'Authorization: Bearer ' . $oauth,
             'Content-Type: application/json'
             ));
             curl_exec($ch);
             });
             
             $app->post('/customers', function (Request $request, Response $response) {
             $oauth = $this->session->oauth;
             $mid = $this->session->mid;
             $body = json_encode(array('firstName' => urlencode($_POST['fname']), 'lastName' => urlencode($_POST['lname'])));
             $ch = curl_init();
             $url = 'https://api.clover.com:443/v3/merchants/' . $mid . '/customers';
             curl_setopt($ch, CURLOPT_URL, $url);
             curl_setopt($ch,CURLOPT_POST, count($body));
             curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
             curl_setopt($ch, CURLOPT_HTTPHEADER, array(
             'Authorization: Bearer ' . $oauth,
             'Content-Type: application/json'
             ));
             curl_exec($ch);
             });
             
             */
            