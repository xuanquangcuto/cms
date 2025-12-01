/**
 * @swagger
 * /api/admin/settings:
 *   get:
 *     summary: Get all settings (Admin)
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All settings grouped by category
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
 *                     general:
 *                       type: object
 *                       properties:
 *                         site_name:
 *                           type: string
 *                         site_description:
 *                           type: string
 *                         site_logo:
 *                           type: string
 *                         site_favicon:
 *                           type: string
 *                     contact:
 *                       type: object
 *                       properties:
 *                         contact_email:
 *                           type: string
 *                         contact_phone:
 *                           type: string
 *                         contact_address:
 *                           type: string
 *                     social:
 *                       type: object
 *                       properties:
 *                         social_facebook:
 *                           type: string
 *                         social_instagram:
 *                           type: string
 *                         social_youtube:
 *                           type: string
 *                         social_linkedin:
 *                           type: string
 *                     footer:
 *                       type: object
 *                       properties:
 *                         footer_copyright:
 *                           type: string
 *                     seo:
 *                       type: object
 *                       properties:
 *                         seo_default_title:
 *                           type: string
 *                         seo_default_description:
 *                           type: string
 *                         seo_default_keywords:
 *                           type: string
 *
 *   put:
 *     summary: Update settings (Admin)
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateSettings'
 *           example:
 *             settings:
 *               - key: site_name
 *                 value: My Company
 *               - key: contact_email
 *                 value: contact@mycompany.com
 *     responses:
 *       200:
 *         description: Settings updated successfully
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
 *                       example: Settings updated successfully
 *       400:
 *         description: Validation error
 *
 * /api/admin/settings/{group}:
 *   get:
 *     summary: Get settings by group (Admin)
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group
 *         required: true
 *         schema:
 *           type: string
 *           enum: [general, contact, social, footer, seo]
 *         description: Settings group name
 *     responses:
 *       200:
 *         description: Settings for the specified group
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
 *       404:
 *         description: Group not found
 *
 * /api/settings:
 *   get:
 *     summary: Get public settings (Public)
 *     tags: [Public]
 *     description: Returns cached public settings (site name, logo, social links, etc.)
 *     responses:
 *       200:
 *         description: Public settings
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
 *                     site_name:
 *                       type: string
 *                       example: Company Name
 *                     site_description:
 *                       type: string
 *                     site_logo:
 *                       type: string
 *                     site_favicon:
 *                       type: string
 *                     contact_email:
 *                       type: string
 *                     contact_phone:
 *                       type: string
 *                     contact_address:
 *                       type: string
 *                     social_facebook:
 *                       type: string
 *                     social_instagram:
 *                       type: string
 *                     social_youtube:
 *                       type: string
 *                     social_linkedin:
 *                       type: string
 *                     footer_copyright:
 *                       type: string
 */
