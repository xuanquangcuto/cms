/**
 * @swagger
 * /api/admin/gallery/albums:
 *   get:
 *     summary: List all albums (Admin)
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by album name
 *       - in: query
 *         name: is_published
 *         schema:
 *           type: boolean
 *         description: Filter by published status
 *     responses:
 *       200:
 *         description: List of albums
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/GalleryAlbum'
 *                 meta:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *
 *   post:
 *     summary: Create new album
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAlbum'
 *     responses:
 *       201:
 *         description: Album created successfully
 *       409:
 *         description: Slug already exists
 *
 * /api/admin/gallery/albums/reorder:
 *   put:
 *     summary: Reorder albums
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               orders:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     display_order:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Albums reordered successfully
 *
 * /api/admin/gallery/albums/{id}:
 *   get:
 *     summary: Get album by ID with images
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Album details with images
 *       404:
 *         description: Album not found
 *
 *   put:
 *     summary: Update album
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAlbum'
 *     responses:
 *       200:
 *         description: Album updated successfully
 *       404:
 *         description: Album not found
 *
 *   delete:
 *     summary: Delete album
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Album deleted successfully
 *       404:
 *         description: Album not found
 *
 * /api/admin/gallery/albums/{id}/images:
 *   post:
 *     summary: Add images to album
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Album ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AddImagesToAlbum'
 *     responses:
 *       201:
 *         description: Images added successfully
 *       404:
 *         description: Album not found
 *
 * /api/admin/gallery/albums/{id}/images/reorder:
 *   put:
 *     summary: Reorder images in album
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Album ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               orders:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     display_order:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Images reordered successfully
 *
 * /api/admin/gallery/albums/{id}/images/{imageId}:
 *   put:
 *     summary: Update image in album (caption)
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Album ID
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Gallery image ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               caption:
 *                 type: string
 *     responses:
 *       200:
 *         description: Image updated successfully
 *       404:
 *         description: Image not found
 *
 *   delete:
 *     summary: Remove image from album
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Album ID
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Gallery image ID
 *     responses:
 *       200:
 *         description: Image removed successfully
 *       404:
 *         description: Image not found
 *
 * /api/gallery/albums:
 *   get:
 *     summary: Get published albums (Public)
 *     tags: [Public]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List of published albums with cover images
 *
 * /api/gallery/albums/{slug}:
 *   get:
 *     summary: Get album detail with all images (Public)
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Album details with all images
 *       404:
 *         description: Album not found
 */
