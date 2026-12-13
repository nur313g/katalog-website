<?php
/**
 * Noor Laundry · contact form handler
 * Template laundry-03 · Digital313
 */

$to       = "halo@noorlaundry.id";
$from     = isset($_REQUEST['email']) ? $_REQUEST['email'] : "";
$name     = isset($_REQUEST['name']) ? $_REQUEST['name'] : "";
$subject  = isset($_REQUEST['subject']) ? $_REQUEST['subject'] : "Pesan baru dari situs Noor Laundry";
$number   = isset($_REQUEST['number']) ? $_REQUEST['number'] : "";
$cmessage = isset($_REQUEST['message']) ? $_REQUEST['message'] : "";

$headers  = "From: " . $from . "\r\n";
$headers .= "Reply-To: " . $from . "\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/html; charset=UTF-8\r\n";

$logo = "assets/img/logo/logo-noor.svg";
$link = "#";

$body  = "<!DOCTYPE html><html lang='id'><head><meta charset='UTF-8'></head><body>";
$body .= "<table style='width: 100%;'>";
$body .= "<thead style='text-align: center;'><tr><td style='border:none;' colspan='2'>";
$body .= "<a href='{$link}'><img src='{$logo}' alt='Noor Laundry'></a><br><br>";
$body .= "</td></tr></thead><tbody><tr>";
$body .= "<td style='border:none;'><strong>Nama:</strong> {$name}</td>";
$body .= "<td style='border:none;'><strong>Email:</strong> {$from}</td>";
$body .= "</tr>";
$body .= "<tr><td style='border:none;'><strong>Telepon:</strong> {$number}</td></tr>";
$body .= "<tr><td style='border:none;'><strong>Subjek:</strong> {$subject}</td></tr>";
$body .= "<tr><td></td></tr>";
$body .= "<tr><td colspan='2' style='border:none;'>{$cmessage}</td></tr>";
$body .= "</tbody></table>";
$body .= "</body></html>";

$send = mail($to, $subject, $body, $headers);
?>
