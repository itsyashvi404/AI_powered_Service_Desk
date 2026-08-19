# Email Delivery Failure & Undelivered NDR Bounce Messages

## Category
Email & Collaboration

## Service
Email Delivery

## Symptoms
- Sender receives Non-Delivery Report (NDR) bounce back message
- Error "550 5.7.1 Service unavailable; Client host blocked"

## Resolution Steps
1. Inspect the NDR error code attached to the returned message.
2. Check if the destination domain or recipient address is valid.
3. Verify email attachments do not exceed the 25MB file size limit or contain blocked executable extensions (`.exe`, `.bat`).
4. Contact Tier 2 Security Operations if outbound IP is listed on spam blocklists.
