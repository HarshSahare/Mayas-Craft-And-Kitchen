export const optEmailTemplate = (otp: string, expiresAt: number) => `
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light only">
  <title>Verify Your Email | Maya's Craft &amp; Kitchen</title>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link
    href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Dancing+Script:wght@500;600;700&display=swap"
    rel="stylesheet">

  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #fff8f3;
      font-family: 'DM Sans', Arial, sans-serif;
      -webkit-text-size-adjust: 100%;
    }

    table {
      border-spacing: 0;
      border-collapse: collapse;
    }

    img {
      display: block;
      border: 0;
      max-width: 100%;
    }

    @media screen and (max-width: 480px) {
      .email-wrapper {
        width: 100% !important;
      }

      .email-content {
        padding-left: 18px !important;
        padding-right: 18px !important;
      }

      .otp-digit {
        width: 34px !important;
        height: 40px !important;
        font-size: 25px !important;
      }

      .main-heading {
        font-size: 36px !important;
      }
    }
  </style>
</head>

<body style="margin:0;padding:0;background-color:#fff8f3;font-family:'DM Sans',Arial,sans-serif;">

  <!-- Hidden inbox preview -->
  <div
    style="display:none;font-size:1px;color:#fff8f3;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
    Use your verification code to confirm your email address.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#fff8f3;">
    <tr>
      <td align="center">

        <table role="presentation" class="email-wrapper" width="600" cellpadding="0" cellspacing="0" border="0"
          style="width:100%;max-width:600px;background-color:#fffaf6;">

          <!-- Brand -->
          <tr>
            <td align="center" style="padding:26px 20px 12px;background-color:#fffaf6;">

              <img src="https://www.mayascraftandkitchen.com/images/navbar_logo.png"  width="40" height="80">

            </td>
          </tr>

          <!-- Greeting and heading -->
          <tr>
            <td class="email-content" style="padding:17px 34px 0;">

              <p
                style="margin:0 0 3px;font-family:'DM Sans',Arial,sans-serif;font-size:13px;line-height:1.6;color:#8b7770;">
                Hi there,
              </p>

              <!-- Main heading: Dancing Script -->
              <h1 class="main-heading"
                style="margin:0;font-family:'Dancing Script','Brush Script MT',cursive;font-size:42px;font-weight:700;line-height:1.2;color:#4b1715;">
                Verify your email
              </h1>

              <!-- Accent underline -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="65" height="4"
                    style="width:65px;height:4px;background-color:#ef756c;border-radius:5px;font-size:0;line-height:0;">
                    &nbsp;
                  </td>
                </tr>
              </table>

              <p
                style="margin:10px 0 12px;font-family:'DM Sans',Arial,sans-serif;font-size:14px;line-height:1.55;color:#8b7770;">
                Please use the verification code below to confirm your email address.
              </p>

            </td>
          </tr>

          <!-- OTP panel -->
          <tr>
            <td class="email-content" style="padding:0 18px;">

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                style="background-color:#fce9e4;border-radius:12px;">
                <tr>
                  <td align="center" style="padding:13px 8px 14px;">

                    <!-- Envelope icon -->
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" valign="middle"
                          style="width:34px;height:34px;background-color:#f8dcd4;border-radius:50%;font-family:'DM Sans',Arial,sans-serif;font-size:20px;color:#6b2b25;">
                          &#9993;
                        </td>
                      </tr>
                    </table>

                    <p
                      style="margin:8px 0 10px;font-family:'DM Sans',Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:2px;line-height:1.5;color:#b95f50;">
                      YOUR VERIFICATION CODE
                    </p>

                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                      <tr>
                     ${otp
                       .split("")
                       .map(
                         (v) => `
                            <td style="padding:0 3px;">
                              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                  <td
                                    class="otp-digit"
                                    align="center"
                                    valign="middle"
                                    style="width:43px;height:43px;background-color:#fff7f2;border:1px solid #f5d8ce;border-radius:6px;font-family:'DM Sans',Arial,sans-serif;font-size:28px;font-weight:700;color:#3f1715;"
                                  >
                                    ${v}
                                  </td>
                                </tr>
                              </table>
                            </td>
                          `,
                       )
                       .join("")}
                      </tr>
                    </table>

                    <!-- Expiry notice with custom clock icon -->
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;">
                      <tr>
                        <!-- Clock icon -->
                        <td valign="middle" style="padding-right:7px;">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                            stroke="#8b4b3f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
                            style="display:block;">
                            <circle cx="12" cy="12" r="9"></circle>
                            <path d="M12 7v5l3 2"></path>
                          </svg>
                        </td>

                        <!-- Expiry text -->
                        <td valign="middle" style="font-family:'DM Sans',Arial,sans-serif;
               font-size:11px;
               line-height:1.5;
               color:#927a72;">
                          This code will expire in
                          <strong style="color:#54201c;">${expiresAt / 1000 / 60} minutes.</strong>
                        </td>
                      </tr>
                    </table>

                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Divider with heart -->
          <tr>
            <td align="center" style="padding:10px 34px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle" style="border-top:1px solid #f1d8ce;font-size:0;line-height:0;">&nbsp;</td>
                  <td align="center"
                    style="padding:0 10px;font-family:'DM Sans',Arial,sans-serif;font-size:17px;color:#e87d70;">&#9825;
                  </td>
                  <td valign="middle" style="border-top:1px solid #f1d8ce;font-size:0;line-height:0;">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Security notice -->
          <tr>
            <td class="email-content" style="padding:0 18px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                style="background-color:#fbf0e9;border-radius:10px;">
                <tr>
                  <td width="52" align="center" valign="middle" style="padding:13px 0 13px 8px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" valign="middle"
                          style="width:36px;height:36px;border-radius:50%;background-color:#f8e2d9;font-family:'DM Sans',Arial,sans-serif;font-size:19px;color:#6a3027;">
                          &#9888;
                        </td>
                      </tr>
                    </table>
                  </td>

                  <td valign="middle"
                    style="padding:12px 12px 12px 4px;font-family:'DM Sans',Arial,sans-serif;font-size:11px;line-height:1.65;color:#8b7770;">
                    <strong style="font-size:11px;color:#54201c;">
                      If you didn't request this verification code,
                    </strong>
                    please ignore this email. No further action is required.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td class="email-content" style="padding:14px 18px 20px;">
              <p
                style="margin:0 0 2px;font-family:'DM Sans',Arial,sans-serif;font-size:11px;line-height:1.6;color:#8b7770;">
                Best regards,
              </p>

              <p
                style="margin:0;font-family:'DM Sans',Arial,sans-serif;font-size:13px;font-weight:700;line-height:1.5;color:#54201c;">
                Maya's Craft &amp; Kitchen
              </p>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding:12px 20px 20px;background-color:#fff5ef;">
              <p
                style="margin:0 0 5px;font-family:'DM Sans',Arial,sans-serif;font-size:11px;line-height:1.6;color:#9b8178;">
                Sweet moments, made with love.
              </p>

              <p style="margin:0;font-family:'DM Sans',Arial,sans-serif;font-size:10px;line-height:1.6;color:#b49b92;">
                &copy; 2026 Maya's Craft &amp; Kitchen. All rights reserved.
              </p>

              <a style="font-family:'DM Sans',Arial,sans-serif;font-size:10px;line-height:1.6;color:#b49b92;text-decoration: none" href="https://www.mayascraftandkitchen.com/">Visit us at www.mayascraftandkitchen.com</a>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>

</html>
`;
