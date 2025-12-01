# Implementation Plan

- [x] 1. Fix icon imports in menu management page





  - Replace @heroicons/react imports with lucide-react equivalents in `/admin/menus/page.js`
  - Update all icon component names according to the mapping in design document
  - Verify icon sizes and className props remain consistent
  - _Requirements: 2.1, 2.2, 2.3, 2.4_
-

- [x] 2. Add Menu navigation item to admin sidebar




  - Import Menu icon from lucide-react in Sidebar component
  - Add new menu item object to menuItems array with title "Menu", href "/admin/menus", and Menu icon
  - Position the menu item after "Media" and before "Người dùng" in the array
  - _Requirements: 1.1, 1.2, 1.4, 1.5_

- [x] 3. Verify build and functionality





  - Run `npm run build` in feannhien directory to ensure no errors
  - Test navigation to menu management page from sidebar
  - Verify active state highlighting works correctly
  - Test all menu management features (create, edit, delete menus and items)
  - _Requirements: 1.3, 2.3_
