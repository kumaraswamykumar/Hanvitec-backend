del /f /q .git\index.lock
git rm -r --cached node_modules
git rm -r --cached database.sqlite.db
git rm -r --cached database.sqlite
git add .
git commit -m "first commit"
git branch -M main
git remote remove origin
git remote add origin https://github.com/kumaraswamykumar/Hanvitec-backend.git
git push -u origin main
