# VPN Authentication & Connectivity Troubleshooting

## Category
Network & VPN

## Service
VPN

## Symptoms
- VPN client cannot connect
- Authentication credentials rejected after password update
- Error "User authentication failed" or timeout

## Resolution Steps
1. Open the VPN client configuration settings and select 'Clear Saved Credentials'.
2. Restart the VPN client application.
3. Re-enter your updated Active Directory username and new password.
4. Verify your multi-factor authentication (MFA) mobile prompt and approve access.
5. If issues persist, flush DNS cache via `ipconfig /flushdns` in terminal and retry.
