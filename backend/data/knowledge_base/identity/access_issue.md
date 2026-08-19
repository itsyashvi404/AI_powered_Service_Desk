# Enterprise Resource Access Request & Permission Denied

## Category
Identity & Access

## Service
Access Permission

## Symptoms
- HTTP 403 Forbidden error on internal intranet / SharePoint site
- Permission denied when accessing shared network drive folder

## Resolution Steps
1. Request manager approval via the IAM Access Request tool for the specific Security Group.
2. Once manager approves, verify IAM role assignment in Active Directory.
3. Log out of Windows session and log back in to refresh Kerberos authentication tokens.
