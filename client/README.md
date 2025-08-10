1. docker-compose up -d

notes:

1. you need to add auth-server-nest and pokemon-server-nest projects (look at the compose file for naming)
   make sure to uncomment in compose and nginx/nginx.conf file.
2. add specific ports like in the dashbords for direct access.
3. there is currenly an issue with nginx so use the direct ports until you finish developing