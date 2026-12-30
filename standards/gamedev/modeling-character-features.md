# Modeling Character Features

How a character's features, such as a nose, an ear or a chin, are built so each reads as its anatomy from every side, what makes its eyes look alive, and how the clothes over them are judged.

## Why

A feature extruded from one profile reads as a block from the side and the front, and points cast straight onto a pocketed surface fold its quads.

## The Forms

- A feature is built from its anatomical forms, each a simple primitive: for a nose, a wedge for the bridge, a ball for the tip, the wings and the columella.
- The forms are joined by a smooth union, its blend width set per region: tight at a crease such as the alar crease, soft across a broad plane such as the bridge.

## The Points

- A protruding feature's points are laid on a closed version of its surface first, then relaxed into its pockets, such as the nostrils, the sockets and the ear canals.
- The relax (Laplacian smoothing) weights each neighbor by its distance plus a constant, so the spacing stays even.

## The Flow

- A pole or a triangle stands where nothing deforms, never at a mouth's corner, an eye's inner corner or the middle of a joint.
- A face keeps closed loops around its eyes and its mouth and along its jaw, so an expression bends along them.

## The Eyes

- An eye is wet: a clear, shiny layer lies over the iris, and a thin line of moisture runs along the lids.
- The highlight on an eye is the light of the scene, so it moves with the head. A drawn style may paint one near the top.
- The upper lid throws a soft shade on the ball under it.
- The white of an eye is a little gray, and darker toward its corners.
- The eyes are looked at from the distance the player talks from, by day and by night.

## Clothes

- A garment is a surface of its own, never cut out of the skin's faces.
- Each new part of a garment, such as a collar or a cuff, is shot alone and up close first, and once in the shade, before it joins the outfit.
- The garment is judged in the game's own light before any picture from the modeling tool, from the front, the side and behind, on a slim and a heavy body.
- Each opening is looked at in the pose that pulls it widest, such as a hand on the lower back for the armhole of a sleeveless top.

## A Torn Mesh

- A generated mesh that tears or folds is traced to its source data, its profile, its measures or its field, before the mesher, the field probed in slices first.

## Related

- [3D Model Review](3d-model-review.md)
- [Rigging For Animation](rigging-for-animation.md)
- [Design By Decomposition](../behavior/design-by-decomposition.md)
