# Internal DNS Name Resolution Failure

## Category
Network & VPN

## Service
DNS

## Symptoms
- Cannot access internal portal websites by hostname
- IP address connections work but domain name connections fail

## Resolution Steps
1. Run `ipconfig /flushdns` in Administrator command prompt.
2. Verify local TCP/IPv4 DNS settings are configured to obtain DNS server address automatically or match corporate DNS server IPs.
3. Restart DNS Client service via `net stop dnscache` and `net start dnscache`.
