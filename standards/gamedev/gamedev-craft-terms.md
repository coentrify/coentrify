# Gamedev Craft Terms

The established terms of the crafts the gamedev standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Aim And Combat](#aim-and-combat) - aiming, hits and close combat
- [Animation](#animation) - keyframed motion and its passes
- [Audio](#audio) - sound levels, the mix and music
- [Captures And Testing](#captures-and-testing) - proof from repeatable runs
- [Collision And Physics](#collision-and-physics) - the shapes that collide and the step that moves them
- [Drawing And Composition](#drawing-and-composition) - perspective, depth and pixel art in 2D
- [Film](#film) - shots, cuts and the sound across them
- [Game Design](#game-design) - loops, pacing and the player's experience
- [Image Quality](#image-quality) - aliasing and its cures
- [Level Design](#level-design) - layout and finding the way
- [Levels Of Detail](#levels-of-detail) - cheaper meshes with distance
- [Lighting And Shadows](#lighting-and-shadows) - lights, shadow maps and their artifacts
- [Modeling](#modeling) - mesh topology and its faults
- [Movement And Camera](#movement-and-camera) - jumping, running, driving and the camera that follows
- [Narrative](#narrative) - story structure and its delivery
- [Navigation](#navigation) - how characters find their way
- [Performance](#performance) - frame time, memory and drawing cost
- [Procedural Generation](#procedural-generation) - worlds built from a seed
- [Rigging](#rigging) - skeletons, skinning and correctives
- [Surfaces And Texturing](#surfaces-and-texturing) - UVs, maps and materials
- [UI](#ui) - menus, the HUD and input response
- [Visual Effects](#visual-effects) - particles, timing and color of effects

## Aim And Combat

- active frames - the part of an attack in which it hurts
- adhesion - the reticle follows a moving target slightly
- aim assist - quiet help that makes controller aim feel precise
- aim down sights - the view moves up to the weapon's sight
- aim friction - aim turns slower while a target is near the reticle
- animation cancel - a new action ends the current animation early
- attack tokens - a few tokens limit how many enemies attack at once
- bullet magnetism - a near miss is bent toward the target
- bullet sponge - an enemy whose only strength is a lot of health
- cancel window - the frames in which an attack may be canceled
- flank - to come at somebody from the side or from behind
- hit flash - the target flashes for a frame or two as it is hit
- hit marker - a small mark that says a shot landed
- hit stop - attacker and target freeze for a few frames on a hit
- hitbox - the volume of an attack that deals damage
- hurtbox - the volume of a body that takes damage
- impact frame - a single drawn frame that marks the hit
- invincibility frames - a short window after a hit that ignores damage
- kill zone - the open stretch between two covers, where a fight happens
- knockback - the target is pushed back along the blow
- melee magnetism - a swing turns toward the nearest enemy within a cone
- parry - a guard at the exact moment turns the blow away
- punish window - the opening an enemy leaves after an attack
- recovery frames - the part of an attack after it hurts
- screen shake - a short nudge of the camera on impact
- snap to target - the aim jumps to the enemy the stick tilts toward
- stagger - a strong hit breaks off what the target was doing
- startup frames - the wind-up before an attack hurts
- stun-lock - one hit leads into the next with no way out
- suppressive fire - shots at the gaps around a cover, which keep whoever is behind it there
- telegraph - the sign an attack gives before it lands
- time to kill - how long a target stands under steady fire
- view model - the hands and the held thing as drawn in first person
- weapon trail - a ribbon drawn along a swing's arc

## Animation

- additive animation - a small motion laid on top of another, such as a breath on a walk
- anticipation - a move against the action that prepares it
- arcs - natural motion follows curved paths
- blend - a crossfade from one animation into the next
- blocking - the key poses alone, stepped, to set the timing
- breakdown - the pose between two keys that shapes the motion
- ease in and ease out - motion speeds up from rest and slows into rest
- follow-through - parts keep moving after the body stops
- foot locking - a planted foot holds its place on the ground
- in-betweens - the frames between the key poses
- key pose - a pose that tells a beat of the action
- overlapping action - parts of the body move on offset timing
- polish pass - the last pass of fine detail on a working animation
- ragdoll - a body handed over to physics
- retargeting - an animation moved onto another skeleton
- root motion - the character's travel driven by the animation itself
- secondary motion - hair, cloth and props that follow the body
- spacing - how far a part moves between frames, which sets its speed
- spline pass - stepped keys turned into smooth interpolated curves
- sprite sheet - the frames of an animation laid out on a grid
- squash and stretch - a body deforms to show speed and impact
- stepped keys - keys held without interpolation

## Audio

- adaptive music - a score that follows the state of play
- ambience bed - a quiet continuous layer of a place's sound
- attenuation - a sound gets quieter with distance from the listener
- cadence - the chords that end a phrase, and how finished it sounds
- call and response - a phrase that asks and a phrase that answers
- crest factor - how far the peaks stand above the average level
- deceptive cadence - an ending that turns away from the home chord
- diegetic sound - sound that comes from inside the world
- ducking - one sound lowers the level of another while it plays
- earcon - a short tune that stands for one message
- fanfare - a short flourish that announces something
- foley - everyday sounds made for a picture, such as steps and cloth
- frequency masking - one sound hides another in the same band
- half cadence - an ending that stops on the fifth chord and waits
- headroom - the margin between the loudest peak and clipping
- horizontal resequencing - music moves between sections as play changes
- impulse response - a recording of a room that gives a sound its echo
- key - the home note and the scale a piece is built on
- leitmotif - a theme tied to a character or a place that returns
- limiter - a ceiling at the output that no peak passes
- loudness - the perceived level of a sound, measured in LUFS
- minor-major seventh - a minor chord with a major seventh, the spy chord
- mix bus - a channel that groups sounds for one level control
- motif - the shortest run of notes that is still known as a theme's own
- Picardy third - a piece in minor that ends on its major home chord
- pitch randomization - a repeated sound varies its pitch slightly
- plagal cadence - the soft ending from the fourth chord home
- round robin - a pool of variations played in turn
- sound occlusion - a wall between the source and the ear dulls the sound
- stems - the parts of a mix, each in a file of its own
- stinger - a short musical cue on an event
- tape stop - a sound that slows and sinks in pitch, as a halted tape does
- triad - a chord of three notes, each a third apart
- true peak - the highest level between the samples as well as on them
- vertical layering - music adds and drops layers with intensity
- voice stealing - a new sound takes the place of the least important one playing

## Captures And Testing

- benchmark scene - a seeded heaviest scene that is timed
- cold start - a start with every cache empty
- deterministic replay - a recorded input plays back to the same result
- golden image - a stored capture a new one is compared against
- headless run - the game runs with no window
- seeded scenario - a start state with fixed random seeds
- soak test - a run of hours that shows leaks and slow decline
- symbolication - an address in a crash report turned back into a name in the code
- turntable - captures of a model from evenly spaced angles
- visual regression test - a capture diffed against its golden image

## Collision And Physics

- broad phase - a cheap pass that finds pairs that may touch
- collision layers and masks - bitmasks of which groups collide with which
- collision proxy - a simple shape that collides in place of the render mesh
- compound collider - one body built from several primitive shapes
- continuous collision detection - sweeps a fast body so it never tunnels through
- convex decomposition - a concave mesh split into convex pieces
- delta time - the time since the last frame
- depenetration - two bodies inside each other are pushed apart
- fixed timestep - physics steps at a constant rate whatever the frame rate
- floating origin - the world shifts so play stays near the origin
- ghost collision - a sliding body snags on an inner edge between pieces
- heightfield collider - terrain collision read from a height grid
- primitive collider - a box, sphere or capsule shape
- raycast - a line sent through the world that says what it meets first
- render interpolation - a picture drawn between the last two physics steps
- rollback - the state is restored and stepped again
- sleeping - a body at rest stops simulating until something wakes it
- tunneling - a fast body passes through a thin one between steps

## Drawing And Composition

- atmospheric perspective - far things lose contrast and shift toward the air's color
- color ramp - an ordered set of colors from dark to bright
- dithering - a pattern of two colors that suggests a third
- draw order - which layer is drawn over which
- foreshortening - a surface shortens as it turns away from the viewer
- horizon line - the eye level where vanishing points sit
- hue shifting - a ramp shifts hue as well as value
- parallax scrolling - farther layers scroll slower than nearer ones
- silhouette - the outline of a shape that reads on its own
- value structure - the light and dark pattern seen without color
- vanishing point - the point where parallel lines in depth meet

## Film

- 180-degree rule - the cameras of a scene stay on one side of its line of action
- animatic - rough stills at their true length, over the sound
- backtiming - a piece of music laid so its end falls on the end of the picture
- button - a last short beat after the end
- cold open - a film starts in the middle of something, before any title
- color script - the colors of a film in one row of small pictures
- end card - the last still, with the name and where to get it
- J-cut - the sound of the next shot comes before its picture
- L-cut - the sound of a shot runs on under the next picture
- match cut - two shots joined by a like shape or movement
- screen direction - the side of the picture a thing moves toward
- speed ramp - a shot that changes its speed as it runs

## Game Design

- alertness state - how sure a character is that somebody is there
- assist mode - options that lower the challenge for any player
- bad luck protection - the chance of a reward grows with each miss
- catch-up mechanic - a rule that helps whoever is behind
- combo - actions that follow closely build a count
- compulsion loop - a habit loop of action and reward
- core loop - the main repeated cycle of play
- dark pattern - a mechanic that works by a trick on the player
- dominant strategy - an option that beats the others everywhere
- dynamic difficulty adjustment - the challenge adapts to how the player does
- emergent gameplay - play that arises from interacting systems
- feature creep - a game that grows by one more thing at a time
- first playable - the first build where the core loop can be played
- flow - full absorption where challenge matches skill
- gameplay chain - loops that each open the next
- ghost - an earlier run shown beside the player
- greybox - a level built from plain shapes to test layout and play
- grind - the same play again for a number, with nothing new on the way
- hysteresis - a higher mark to start than to stop, so a state never flips back and forth
- intensity curve - the rise and fall of tension over a level or a game
- juice - generous feedback across the senses for every action
- kishotenketsu - a four-beat structure of introduction, development, twist and conclusion
- last known position - where a character last saw somebody, and searches first
- player agency - the power to make choices that matter, the wrong ones included
- playtest - observed play by players to test the design
- press your luck - a pot that grows, to be kept or lost
- rubber banding - rivals that speed up behind the player and slow down ahead, in secret
- softlock - a state the player cannot progress out of
- synergy - parts that do more together than apart
- systemic design - rules that hold for everything and act on each other
- vertical slice - one complete section at final quality
- vision cone - the angle and the distance in which a character sees

## Image Quality

- aliasing - jagged or flickering edges from sampling below the detail
- anisotropic filtering - keeps textures sharp at grazing angles
- color grading - the colors of the finished picture shifted toward one mood
- dynamic resolution - the picture is drawn smaller while a frame is slow
- FXAA - a cheap post-process edge blur
- ghosting - trails behind moving objects from temporal reuse
- highlight roll-off - how gently the brightest parts run into white
- mipmapping - prefiltered smaller texture levels for distance
- MSAA - multisampling at geometry edges
- render scale - the size the world is drawn at, beside the size of the screen
- sharpening - a filter that restores detail after a soft resolve
- shimmering - temporal aliasing that flickers as the camera moves
- SMAA - a post-process antialiasing that finds edge shapes
- specular aliasing - sparkle on shiny, detailed surfaces
- supersampling - rendering above the output resolution and scaling down
- TAA - temporal antialiasing that blends jittered frames over time

## Level Design

- ability gate - a place that a later tool or skill opens
- breadcrumbs - small rewards that lead the player along a path
- critical path - the route a player must take to finish
- districts - areas with a shared character
- edges - boundaries the player does not move along
- environmental storytelling - the space tells the story through what it holds
- funnel - ways that run together before something everybody should see
- gating - access held back until an ability or a key is found
- hub and spokes - a central area with paths out to regions
- landmarks - points of reference seen from afar
- leading lines - shapes in the scene that draw the eye to a goal
- loop-back shortcut - a path that opens back to an earlier area
- nodes - junctions and squares the player enters
- one-way drop - a way down that cannot be climbed again
- paths - channels the player moves along
- set dressing - the small things that make a place look used
- set piece - one big scripted moment in a level
- sightline - what the player can see from a spot
- sketch-map test - the player draws the map from memory after play
- vista - a wide view that opens all at once
- wayfinding - how a player finds the way by reading the world
- weenie - a tall distant landmark that pulls the player toward it

## Levels Of Detail

- cross-fade - a dithered blend between two levels at a switch
- draw distance - the range beyond which a mesh is not drawn
- edge collapse - the simplification step that merges two vertices
- HLOD - many objects merged into one mesh for distance
- hysteresis - different switch distances in and out, so a level does not flicker
- impostor - a camera-facing card that stands in for a far mesh
- LOD - a lower detail version of a mesh for distance
- LOD chain - the ordered set of levels from full detail down
- mesh decimation - automatic polygon reduction
- popping - a visible jump as a level switches
- quadric error metric - the error measure most simplifiers minimize
- screen-space error - simplification error measured in pixels on screen
- shadow proxy - a cheaper mesh that casts a mesh's shadow

## Lighting And Shadows

- ambient occlusion - darkening where surfaces block ambient light
- angular diameter - the light's apparent size, which sets shadow softness
- auto-exposure - the picture brightens and darkens by itself, as an eye does
- baked lighting - light precomputed into lightmaps
- bloom - a soft glow that spreads from the brightest parts of the picture
- cascade split - the distance where one shadow cascade hands to the next
- cascaded shadow maps - shadow maps nested by distance from the camera
- caustics - moving patterns of light focused by water or glass
- clipping - a light in a picture cut off at plain white, so its true strength is lost
- contact shadows - short traced shadows where objects meet a surface
- directional light - a light whose rays are parallel, such as the sun
- environment map - a picture of the surroundings, for surfaces to reflect
- exposure - how bright a given light comes out in the picture
- fill light - a soft light that opens the shade
- global illumination - light that bounces from one surface onto the next
- height fog - haze that lies thick low down and thins out with height
- HDRI - a picture of the surroundings that holds their true brightness, so it can light a scene
- hemisphere light - one color of light from above and one from below
- ice halo - a ring of light around the sun or the moon, from ice crystals in the air
- image-based lighting - light taken from a picture of the surroundings
- key light - the main light of a scene
- light leaking - light that shows through a wall too thin for the technique
- light probe - a sample of the light at a point for moving objects
- middle gray - a surface of 18 percent, the measure of an exposure
- PCF - percentage-closer filtering that softens shadow map edges
- penumbra - the soft edge of a shadow
- peter panning - a shadow detached from its caster by too much bias
- planar reflection - the scene drawn again, mirrored, for one flat surface such as a lake
- practical light - a lamp that is seen in the scene and lights it
- reflection probe - a picture of the surroundings taken at one point, for what shines near it
- rim light - a bright edge that lifts a shape off its background
- shadow acne - self-shadowing stripes from too little bias
- shadow bias - an offset that keeps a surface from shadowing itself
- shadow map - a depth image from the light that decides what is shaded
- shadow swimming - shadow edges crawl as the light or camera moves
- skylight - the light of the whole sky, which gives shade its color
- terminator - the line on a body where light turns to shade
- texel snapping - the shadow map moves in whole texels so edges stay still
- tone mapping - the curve that fits a scene's range of light to the screen, such as ACES or AgX
- volumetric fog - haze that light shows through, with shafts and shadows in it

## Modeling

- apply transforms - bake scale and rotation into the mesh
- coplanar faces - two faces in one plane, which fight in depth
- edge flow - loops laid along the forms and the lines of deformation
- edge loop - a ring of connected edges around a form
- manifold - a closed surface where every edge joins two faces
- marching cubes - builds a mesh from a sampled field
- n-gon - a face with more than four sides
- normals - the direction a face points, which sets its shading
- pivot - the point a mesh rotates and scales around
- pole - a vertex where three or five edges meet
- quad topology - a mesh built from four-sided faces
- retopology - a clean, light mesh rebuilt over a dense one
- signed distance field - a shape stored as distance to its surface
- smooth union - two distance fields joined with a blended seam
- shut line - the thin gap around a part that opens, such as a car door
- subdivision surface - a mesh smoothed by repeated subdivision
- support loop - an edge loop that holds a crease or a joint's shape
- vertex relaxation - points moved toward their neighbors for even spacing
- z-fighting - two surfaces at one depth that flicker

## Movement And Camera

- acceleration and friction - speed builds and bleeds over time for weight
- apex hang - gravity lowers near the top of a jump
- camera deadzone - an area where the player moves and the camera holds
- camera look-ahead - the camera leads in the direction of travel
- corner correction - a blocked jump is nudged around a corner
- coyote time - a jump still counts just after leaving a ledge
- critically damped spring - a spring that settles as fast as it can without swinging
- drift - a controlled slide of a vehicle through a turn
- fast fall - stronger gravity on the way down
- input buffering - an early press is stored and runs when it can
- ledge correction - a body that nearly clears a ledge is lifted onto it
- mantle - the body pulls itself up over an edge
- speed-sensitive steering - the steering angle narrows with speed
- spring arm - the pole a third-person camera hangs on, shortened by a wall
- stick dead zone - the first part of a stick's travel, which counts as nothing
- tilt-shift - one sharp strip with blur above and below, which makes a scene look like a model
- traction assist - help that keeps the tires from slipping
- variable jump height - a tap hops and a hold jumps higher
- wall jump - a jump that kicks off a wall

## Narrative

- bark - a short line a character says in passing, set off by what happens
- branching narrative - a story that splits on the player's choices
- Chekhov's gun - a detail shown early pays off later
- contextual dialog - lines picked by the state of the world and what happened before
- emergent narrative - a story that arises from systems and play
- foreshadowing - hints of what will come
- frame story - a story told within another story
- hero's journey - departure, trial and return as a story shape
- in medias res - a story that opens in the middle of the action
- kishotenketsu - a four-part shape with a twist in place of conflict
- ludonarrative harmony - play and story say the same thing
- nonlinear narrative - events told out of their order
- show, don't tell - meaning carried by action and image over exposition
- three-act structure - setup, confrontation and resolution
- unreliable narrator - a narrator whose account cannot be trusted

## Navigation

- A* - a shortest-path search guided by a distance estimate
- agent radius - the body width a navigation mesh is baked for
- flow field - one map of directions that a whole crowd follows
- local avoidance - agents steer around each other on top of their path
- max slope - the steepest walkable incline
- navigation mesh - polygons that mark where an agent can walk
- off-mesh link - a connection for a jump, a ladder or a door
- path smoothing - a path pulled tight through the mesh's portals
- steering behaviors - simple pulls such as seek, flee and avoid, added into one movement
- step height - the highest step an agent climbs
- tiled navigation mesh - a mesh in tiles, rebuilt tile by tile

## Performance

- batching - many draws merged into one draw call
- data-oriented design - data laid out the way it is processed
- dirty flag - a value is recomputed only when marked changed
- draw call - one command to the GPU to draw a mesh
- frame budget - the time a frame may take, split per system
- frame pacing - frames that come at an even beat
- frame time percentile - the slowest frames, such as the 99th percentile
- frustum culling - skipping what is outside the camera's view
- GPU instancing - many copies of one mesh drawn in one call
- hot spot - the code where the profiler finds the time goes
- motion-to-photon latency - the time from a press to its picture on the screen
- object pooling - reusing objects in place of allocating new ones
- occlusion culling - skipping what is hidden behind other objects
- one-percent low - the frame rate of the slowest hundredth of the frames
- overdraw - pixels shaded more than once in a frame
- shader prewarming - shaders compiled before play to avoid a hitch
- spatial partition - a grid or a tree that answers what is near
- streaming - assets loaded in the background during play
- structure of arrays - an array per field, so a pass reads memory in order
- texture atlas - many small textures packed into one
- time slicing - heavy work spread over several frames
- vertex animation texture - a movement baked into a texture, so the graphics card plays it on many copies
- vertex cache optimization - triangles reordered to reuse transformed vertices

## Procedural Generation

- chunk - a fixed-size piece of the world built on its own
- coordinate hashing - a chunk's seed from the world seed and its position
- delta save - a save that holds only what the player changed
- domain warping - noise coordinates offset by more noise
- fractal noise - octaves of noise summed for detail at many scales
- heightmap - a grid of heights that shapes terrain
- noise - smooth random values such as Perlin or simplex
- Poisson disk sampling - scattered points with a minimum spacing
- PRNG - a seeded generator of repeatable random numbers
- seed - the number a generator builds the same result from
- world streaming - chunks loaded and unloaded around the viewer

## Rigging

- bind pose - the pose the mesh is skinned in
- bone roll - the rotation of a bone around its own axis
- candy-wrapper effect - a twisted joint collapses under linear skinning
- combination shape - a corrective driven by two shapes at once
- corrective shape key - a shape blended in to fix a joint's deformation
- driver - a value that drives a shape or bone from another
- dual quaternion skinning - skinning that keeps volume in a twist
- helper bone - an extra bone that keeps a joint's volume
- IK/FK switch - a limb toggled between goal-driven and rotation-driven control
- in-between shape - a corrective at a partial angle of a joint
- influence limit - the most bones that may move one vertex
- inverse kinematics - joint angles solved from a goal for the end of a limb
- linear blend skinning - vertices moved by a weighted sum of bone transforms
- pole vector - the target that sets which way a knee or an elbow points
- pose space deformation - shapes blended in by the skeleton's pose
- twist bone - a bone that spreads a limb's roll along its length
- two-bone IK - an analytic solve for a two-segment limb
- weight normalization - a vertex's weights scaled to sum to one
- weight painting - setting how much each bone moves each vertex
- weight transfer - weights copied from one mesh onto another

## Surfaces And Texturing

- absorption - light lost on its way through water or glass, red first in water
- albedo - the base color without light or shadow
- ambient occlusion map - a map of how much ambient light reaches each point
- alpha test - a pixel of a picture is drawn or dropped by its alpha, with nothing in between
- baking - detail from a high mesh projected into a low mesh's maps
- cel shading - light in a few flat steps, as in a cartoon
- channel packing - several grayscale maps stored in one texture's channels
- decal - a mark laid over a surface, such as a stain or a poster
- emissive - a surface that shines by itself
- green channel - the part of a normal map that OpenGL and DirectX read in opposite directions
- Fresnel effect - a surface reflects more the flatter the angle it is seen at
- glints - tiny flashes where grains of a surface mirror the light into the camera
- interior mapping - rooms drawn behind flat glass by the window's shader, with no room built
- inverted hull - a copy of a shape, larger and turned inside out, that shows around the shape as a drawn line
- leaf card - a flat piece with a picture of leaves on it
- linear color space - stored values proportional to light, for data maps
- material instance - a copy of a material with its own parameter values
- metallic - a map that marks metal from non-metal
- normal map - a map that fakes surface detail in the lighting
- normal transfer - a mesh is lit as if it had the shape of a simpler one, such as leaves by a ball
- PBR - physically based rendering of light and materials
- procedural noise texture - wear and variation computed in the material, with no image
- refraction - the bent view through water or glass
- roughness - a map of how blurred a surface's reflections are
- snow accumulation - snow piled on whatever faces the sky
- snowdrift - a bank of snow shaped by the wind
- sRGB - the gamma-encoded color space for color maps
- subsurface scattering - light that enters a surface and leaves it nearby, as in skin, leaves, wax and snow
- surface deformation - ground that keeps the print of what presses it, such as snow, sand or mud
- tangent space - the frame a normal map is stored relative to
- texel density - texture pixels per unit of surface
- tiling - one texture laid side by side over a large surface
- trim sheet - a texture of reusable strips for many surfaces
- triplanar mapping - a texture projected from three axes without UVs
- UV seam - an edge where the UV layout is cut
- UV unwrapping - flattening a mesh's surface into texture space

## UI

- action map - the table that ties each action to its keys and buttons
- affordance - a look that shows what can be done with an element
- diegetic UI - interface that exists inside the world
- disabled state - an inactive control that still reads
- Fitts's law - a target is faster to hit when large and near
- focus navigation - moving between controls with a gamepad or keys
- Gestalt grouping - nearness and likeness that make items read as one group
- hover state - a control reacting as the pointer is over it
- HUD - the information laid over play
- input latency - the delay from a press to its response
- layout shift - controls moving as content changes
- redundant coding - meaning carried by color, shape and sound at once
- tabular figures - digits of one width, so a counting number stands still
- toast - a brief message that disappears on its own

## Visual Effects

- additive blending - colors add for glowing light
- billboard - a flat picture that always turns toward the camera
- color over lifetime - a ramp a particle moves through as it ages
- emitter - the source that spawns particles
- envelope - the attack, hold and decay of an effect over time
- flipbook - an animation played from frames in a texture
- impact flash - a bright frame at the moment of release
- particle system - many small sprites or meshes simulated together
- seamless loop - a loop whose end matches its start
- soft particles - particles that fade where they meet geometry
- spindrift - loose snow or spray the wind carries along the surface
- trail - a ribbon left behind a moving point

## Related

- [Craft Terms](../docs/craft-terms.md)
