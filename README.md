# RJ Game Store

## File gula
- `index.html` : store (CSS + JS bhitorei)
- `admin.html` : admin panel (CSS + JS bhitorei)
- `db.js` : database connection
- `supabase-setup.sql` : database table banano
- `sample-snake.html` : test korar jonno ekta game

## GitHub Pages e live kora
1. GitHub e notun **public** repository khulun.
2. Sob file upload korun (Add file > Upload files).
3. Settings > Pages > Source: **Deploy from a branch** > `main` / `(root)` > Save.
4. Kichukkhon por link: `https://USERNAME.github.io/REPO/` (admin: `.../admin.html`)

## Database connect (na korle DEMO MODE)
Demo mode e post kora game shudhu apnar browser e thake, onno keu dekhbe na.

1. supabase.com e free project khulun.
2. SQL Editor e `supabase-setup.sql` paste kore Run.
3. Authentication > Users e apnar admin user banan, tarpor SQL file er shesh line ta run korun.
4. Authentication settings e notun signup off kore din.
5. Project URL ar **anon / publishable** key `db.js` er upore boshan.

`service_role` / secret key kokhono file e rakhben na.

## Game code
Puro game ek HTML file e hote hobe (CSS, JS bhitore). Chobi/sound lagle internet link ba data URL din.
Security r jonno game sandbox e chole, tai score save page bondho korle thake na.

## Jene rakhun
- **Copyright:** notice deya ache, kintu web page er code keu dekhte para purapuri bondho kora jay na.
- **IP / country:** VPN use korle VPN er IP dekhabe. Visitor nije je naam dey seta verified na.
- **Privacy:** footer e logging er kotha lekha ache, seta rekhe din.
- Supabase er free project onekdin use na hole pause hote pare.
