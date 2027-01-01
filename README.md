# City Life: Maple Bay

A cel-shaded, third-person city life game. Double-click `index.html` to play in Chrome or Edge.
It needs an internet connection because the 3D engine (Three.js 0.186.0) loads from a CDN. Nothing has to be installed.

Your progress saves by itself in the browser you play in.

## Controls

| Key | Action |
| --- | --- |
| W A S D | Move or drive |
| Mouse | Look (click the game first, Esc frees the mouse) |
| Shift | Run |
| Space | Jump, or handbrake in a car |
| E | Talk, use, help |
| F | Get in or out of a car |
| G | Mask and bag on or off |
| H | Horn |
| Tab or P | Phone |
| M | Map and taxi |
| Scroll | Zoom |
| T, 1, 2 | Chat, wave, cheer (when playing together) |

Doors open by themselves. Walk up to any business, or a home you or your friend owns, and keep walking to go in or out.

Trump Tower is the gold skyscraper south of the park. Step into the lift in the lobby and press E to ride to the penthouse.

## Guns

Bullseye Outfitters, across the two-towered bridge, sells six guns and has a shooting range where every gun is free to try. Press Q to draw or switch, left click to fire, right click to aim, R to reload and X to put the gun away. The Longshot has a real scope: scroll while aiming to zoom from 4x to 12x. Ammo is free.

Nobody gets badly hurt: people see stars for a few seconds and get up again. The police do not like it though. From three dots up they shoot back, and if you run out of health you wake up in the hospital with a bill. Get far enough away for long enough and they give up. You cannot hurt your friend.

## Robbing a bank

Bullseye Outfitters also sells a duffel bag with a mask, a bigger bag and a safe drill. Press G to put on the mask and bag, then press E at the doors of a bank to kick them in. The alarm gives you 75 seconds before the police arrive, or 100 at night when the bank is closed.

1. Kick open the staff gate.
2. Set up the drill on the safe and hold E. Ease off before it overheats: the green zone is fastest, and a jam costs you time.
3. Hold E to fill the bag with cash and gold. A full bag slows you down.
4. Run. The money is only yours once the police stop looking. If they arrest you or knock you out, it is gone.

A vault refills after a day and a half. With a friend you both drill the same safe and carry your own bags.

## Working at the garage

Wrench & Sons Garage is next to Bullseye Outfitters, across the two-towered bridge. Apply at the counter, then pick a work order. Customers bring in 13 kinds of trouble, from an oil change to a full engine rebuild.

1. Take tools from the red toolchest. Your tray holds 6, or 10 with a rolling cart. New parts come from the parts cage.
2. Open the hood and plug in the scan tool to find the fault. The blue line on your work order always says what to do next.
3. Click or hold on a bolt to undo or tighten it, and right click to undo it again. Important bolts need the torque wrench: hold, and let go in the green.
4. For engine jobs, unplug the engine, hook it to the crane, lift it with W, and lower it onto the stand with S. Steady it with A and D. F turns it upside down. Old gaskets and seals never seal twice, so fit new ones.
5. Put it all back, fill the fluids, close the hood and turn the key. If you missed something, the engine tells you.

Careful work earns a bigger tip. With a friend you can both work on the same car, and you both get paid.

## Driving

Hold Space while steering at speed to drift. The longer you hold the drift, the more it charges: blue sparks give a short boost when you let go, orange sparks a longer one. Space without steering is the brake. Tires throw up cartoon clouds while they slide.

## Cars

Auto Row, just across the two-towered bridge, has four dealers: Tesla, Autohaus Maple (Porsche, BMW, Mercedes, Mini, VW), Velocity Exotics (Lamborghini, Ferrari, Bugatti) and Route 66 Motors (Ford, Dodge, Chevrolet, Jeep). Zoom Motors sells Honda and Toyota. Press F at a car on show, or walk in. Every car has a free 90 second test drive.

## Playing together

1. Send your friend `City Life for a friend.zip`. They unzip it and open `index.html` in Chrome or Edge. Both copies must be the same version.
2. One of you presses **Play together**, then **Host a game**, and shares the 6 character code.
3. The other presses **Play together**, types the code and joins.

It works on the same Wi-Fi or on different ones, with no router settings to change. The host's computer runs the city, so the host keeps their game open.
Each player keeps their own money, job, homes and friendships. The clock, residents, traffic and emergencies are shared, so sleeping or working moves time on for both.

The two games talk directly to each other. A free public service, PeerJS, only matches the code to the right computer. As with any direct connection, the two computers learn each other's internet address, so share codes only with people you know.
Some strict networks (certain phone hotspots, schools and offices) block direct connections between different houses. A relay account fixes that: see `RELAY` at the top of `js/net.js`.

## Where things live

| File | What it holds |
| --- | --- |
| `js/data.js` | Businesses, jobs, homes, prices, goals, dialogue. Start here to change the balance |
| `js/roads.js` | The street plan: curves, the river, bridges, roundabouts. Every street is bent from a simple plan here |
| `js/architecture.js` | What each building looks like, sized by how successful the business is |
| `js/core.js` | Cel shading, ink outlines, geometry builder |
| `js/world.js`, `js/interiors.js` | The city, sky, sea and every room |
| `js/people.js` | Characters and residents' daily lives |
| `js/garage.js` | The shape of every real car, from its side profile |
| `js/vehicles.js` | Cars, traffic lights, emergency vehicles |
| `js/guns.js` | Every gun, how it feels, hit effects and the shooting range. The numbers to tweak are in `GUNS` at the top |
| `js/heist.js` | The banks, the vault, the drill and the loot. Values are in `LOOT` at the top |
| `js/mechanic.js` | The garage: customers, repairs, lift and crane. Jobs and pay are in `JOBS` at the top |
| `js/engine.js` | Every tool, engine part and car part |
| `js/doors.js` | Doors you walk through, and drawing the room behind an open door |
| `js/tower.js` | Trump Tower: lobby, lift, penthouse and what he says |
| `js/police.js` | Wanted level, squads and arrests |
| `js/net.js` | Playing together |
| `js/driving.js` | How cars drive, drift and boost. The numbers to tweak are in `TUNE` at the top |
| `js/services.js` | City rating, fires, ambulances, police, errands, new day |
| `js/ui.js`, `js/phone.js`, `js/minigames.js` | Screens, counters, dialogue and work shifts |
| `js/player.js`, `js/main.js` | Movement, camera, driving, start-up and the main loop |
