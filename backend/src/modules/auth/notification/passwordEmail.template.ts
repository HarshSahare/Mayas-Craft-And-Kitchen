import { env } from "../../../config/env";

export const passwordResetEmailTemplate = (resetUrl: URL) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset Your Password</title>

  <link
    href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Dancing+Script:wght@600;700&display=swap"
    rel="stylesheet"
  />
</head>

<body
  style="
    margin: 0;
    padding: 0;
    background-color: #fff8f3;
    font-family: 'DM Sans', Arial, sans-serif;
    color: #4b302b;
  "
>
  <table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    style="background-color: #fff8f3; padding: 30px 12px;"
  >
    <tr>
      <td align="center">
        <table
          role="presentation"
          width="100%"
          cellpadding="0"
          cellspacing="0"
          border="0"
          style="
            max-width: 520px;
            background-color: #ffffff;
            border-radius: 18px;
            overflow: hidden;
          "
        >
          <!-- Header -->
          <tr>
            <td align="center" style="padding: 30px 24px 16px;">
              <img
                src="https://www.mayascraftandkitchen.com/images/navbar_logo.png"
                alt="Maya's Craft & Kitchen"
                width="150"
                style="
                  display: block;
                  width: 150px;
                  max-width: 100%;
                  height: auto;
                  border: 0;
                "
              />
            </td>
          </tr>

          <!-- Heading -->
          <tr>
            <td align="center" style="padding: 8px 28px 0;">
              <h1
                style="
                  margin: 0;
                  color: #8b4b3f;
                  font-family: 'Dancing Script', cursive, Georgia, serif;
                  font-size: 36px;
                  font-weight: 700;
                  line-height: 1.3;
                "
              >
                Forgot Your Password?
              </h1>

              <p
                style="
                  margin: 12px 0 0;
                  color: #765c54;
                  font-size: 14px;
                  line-height: 1.8;
                "
              >
                We received a request to reset the password for your
                Maya's Craft & Kitchen account.
              </p>
            </td>
          </tr>

          <!-- Main content -->
          <tr>
            <td align="center" style="padding: 26px 28px 12px;">
              <table
                role="presentation"
                width="100%"
                cellpadding="0"
                cellspacing="0"
                border="0"
                style="
                  background-color: #fce9e4;
                  border-radius: 14px;
                "
              >
                <tr>
                  <td align="center" style="padding: 28px 20px;">
                    <p
                      style="
                        margin: 0 0 10px;
                        color: #765047;
                        font-size: 13px;
                        line-height: 1.6;
                      "
                    >
                      Click the button below to securely reset your password.
                    </p>

                    <!-- Reset button -->
                    <table
                      role="presentation"
                      cellpadding="0"
                      cellspacing="0"
                      border="0"
                      style="margin: 18px auto;"
                    >
                      <tr>
                        <td
                          align="center"
                          bgcolor="#8b4b3f"
                          style="border-radius: 8px;"
                        >
                          <a
                            href="${resetUrl}"
                            target="_blank"
                            style="
                              display: inline-block;
                              padding: 14px 30px;
                              color: #ffffff;
                              font-family: 'DM Sans', Arial, sans-serif;
                              font-size: 14px;
                              font-weight: 700;
                              text-decoration: none;
                              border-radius: 8px;
                            "
                          >
                            Reset Password
                          </a>
                        </td>
                      </tr>
                    </table>

                    <p
                      style="
                        margin: 10px 0 0;
                        color: #765047;
                        font-size: 12px;
                        line-height: 1.8;
                      "
                    >
                      This link will expire in ${env.RESET_TTL_MS / 1000 / 60} minutes.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Security notice -->
          <tr>
            <td style="padding: 14px 28px 10px;">
              <table
                role="presentation"
                width="100%"
                cellpadding="0"
                cellspacing="0"
                border="0"
              >
                <tr>
                  <td
                    valign="top"
                    width="26"
                    style="
                      padding: 2px 8px 0 0;
                      color: #8b4b3f;
                      font-size: 17px;
                    "
                  >
                    &#128274;
                  </td>

                  <td
                    style="
                      color: #765c54;
                      font-size: 12px;
                      line-height: 1.8;
                    "
                  >
                    If you didn't request a password reset, you can safely
                    ignore this email. Your password will remain unchanged.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Alternative link -->
          <tr>
            <td style="padding: 10px 28px 20px;">
              <p
                style="
                  margin: 0 0 8px;
                  color: #765c54;
                  font-size: 12px;
                  line-height: 1.8;
                "
              >
                If the button doesn't work, copy and paste this link into
                your browser:
              </p>

              <a
                href="${resetUrl}"
                target="_blank"
                style="
                  color: #8b4b3f;
                  font-size: 12px;
                  line-height: 1.8;
                  word-break: break-all;
                  text-decoration: underline;
                "
              >
                ${resetUrl}
              </a>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td align="center" style="padding: 0 28px;">
              <table
                role="presentation"
                width="100%"
                cellpadding="0"
                cellspacing="0"
                border="0"
              >
                <tr>
                  <td
                    style="
                      border-top: 1px solid #f0ddd6;
                      font-size: 0;
                      line-height: 0;
                    "
                  >
                    &nbsp;
                  </td>
                  <td
                    align="center"
                    width="44"
                    style="
                      color: #c58b7d;
                      font-size: 16px;
                      padding: 0 10px;
                    "
                  >
                    &#10084;
                  </td>
                  <td
                    style="
                      border-top: 1px solid #f0ddd6;
                      font-size: 0;
                      line-height: 0;
                    "
                  >
                    &nbsp;
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td align="center" style="padding: 18px 28px 26px;">
              <p
                style="
                  margin: 0;
                  color: #765c54;
                  font-size: 13px;
                  line-height: 1.8;
                "
              >
                With love and care,
              </p>

              <p
                style="
                  margin: 2px 0 0;
                  color: #8b4b3f;
                  font-family: 'Dancing Script', cursive, Georgia, serif;
                  font-size: 27px;
                  font-weight: 700;
                "
              >
                Maya's Craft & Kitchen
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td
              align="center"
              style="
                padding: 18px 24px;
                background-color: #fdf1ec;
                color: #9b8178;
                font-size: 10px;
                line-height: 1.8;
              "
            >
              You're receiving this email because a password reset was
              requested for your account.

              <br />

              &copy; ${new Date().getFullYear()} Maya's Craft & Kitchen.
              All rights reserved.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
