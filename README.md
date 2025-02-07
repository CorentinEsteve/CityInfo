CityInfo Project - README.txt

Overview:
----------
CityInfo is a Next.js website that uses SSG to pre-build city pages. This file outlines how to clone, run, build, and deploy the project both locally and on your OVH VPS.

Local Setup:
-------------
1. Clone the Repository:
   git clone <YOUR_REPO_URL>
   cd <repo-folder>

2. Install Dependencies:
   npm install

3. Development Mode:
   Run: npm run dev
   Then open http://localhost:3000 in your browser.

4. Build for Production:
   Run: npm run build

5. Run Production Locally:
   Run: npm run start
   Then open http://localhost:3000 in your browser.

Server Deployment (OVH VPS):
-----------------------------
1. SSH into Your VPS:
   ssh debian@vps-3f998954

2. Clone the Repository:
   sudo mkdir -p /var/www/cityinfo
   sudo chown debian:debian /var/www/cityinfo
   cd /var/www/cityinfo
   git clone https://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@github.com/CorentinEsteve/cityinfonext.git .
   
3. Install Dependencies and Build:
   npm install
   npm run build

4. Start the App with PM2 (Using Standalone Mode):
   pm2 delete all
   pm2 start .next/standalone/server.js --name "cityinfo"
   pm2 save

5. Configure Nginx as a Reverse Proxy:
   a. Create the file /etc/nginx/sites-available/cityinfo.fr with:

      server {
          listen 80;
          server_name cityinfo.fr www.cityinfo.fr;

          location / {
              proxy_pass http://localhost:3000;
              proxy_http_version 1.1;
              proxy_set_header Host $host;
              proxy_set_header X-Real-IP $remote_addr;
          }
      }

   b. Remove the default site if it exists:
      sudo rm /etc/nginx/sites-enabled/default

   c. Enable your site:
      sudo ln -s /etc/nginx/sites-available/cityinfo.fr /etc/nginx/sites-enabled/

   d. Test and Restart Nginx:
      sudo nginx -t
      sudo systemctl restart nginx

6. Update DNS:
   Ensure the domain "cityinfo.fr" has an A record pointing to your VPS IP (<YOUR_VPS_IP>).

7. Environment Variables:
   If your app uses environment variables, create a ".env" file in the project root and add the required variables.

That's it. Your app should now be accessible both locally and via your domain.


Pushing to server:
-----------------------------
# SSH into your server
ssh debian@vps-3f998954

# Go to project directory
cd /var/www/cityinfo

# Pull latest changes
git pull

# Install any new dependencies
npm install

# Build on server
npm run build

# Restart the app
pm2 restart cityinfo

# Reboot server if necessary
sudo reboot