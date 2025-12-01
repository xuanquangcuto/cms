/**
 * @swagger
 * /api/admin/contacts:
 *   get:
 *     summary: List contact submissions (Admin)
 *     tags: [Contacts]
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
 *         name: is_read
 *         schema:
 *           type: boolean
 *         description: Filter by read/unread status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name, email, or subject
 *     responses:
 *       200:
 *         description: List of contact submissions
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
 *                     $ref: '#/components/schemas/ContactSubmission'
 *                 meta:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *
 * /api/admin/contacts/unread-count:
 *   get:
 *     summary: Get unread submissions count
 *     tags: [Contacts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread count
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     count:
 *                       type: integer
 *                       example: 5
 *
 * /api/admin/contacts/{id}:
 *   get:
 *     summary: Get contact submission by ID
 *     tags: [Contacts]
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
 *         description: Submission details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ContactSubmission'
 *       404:
 *         description: Submission not found
 *
 *   delete:
 *     summary: Delete contact submission
 *     tags: [Contacts]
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
 *         description: Submission deleted successfully
 *       404:
 *         description: Submission not found
 *
 * /api/admin/contacts/{id}/read:
 *   put:
 *     summary: Mark submission as read
 *     tags: [Contacts]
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
 *         description: Submission marked as read
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ContactSubmission'
 *       404:
 *         description: Submission not found
 *
 * /api/contact:
 *   post:
 *     summary: Submit contact form (Public)
 *     tags: [Public]
 *     description: Rate limited to 5 submissions per hour per IP address
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SubmitContact'
 *     responses:
 *       201:
 *         description: Contact form submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Thank you for your message. We will contact you soon.
 *       400:
 *         description: Validation error
 *       429:
 *         description: Rate limit exceeded (max 5 per hour per IP)
 */
