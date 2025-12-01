# Design Document

## Overview

This design addresses two issues:
1. Adding a "Menu" navigation item to the admin sidebar to make the existing menu management page accessible
2. Fixing icon imports in the menu management page to use the correct library (lucide-react instead of @heroicons/react)

The solution is straightforward as both the backend API and frontend page already exist - we just need to expose the functionality through the navigation and fix the icon library mismatch.

## Architecture

### Component Structure

```
Sidebar Component (feannhien/src/components/admin/Sidebar.js)
├── menuItems array
│   └── Add new menu item for "Menu" management
│
Menu Management Page (feannhien/src/app/admin/menus/page.js)
└── Replace @heroicons/react imports with lucide-react equivalents
```

### Icon Library Mapping

The menu management page currently uses @heroicons/react but the project uses lucide-react. Here's the mapping:

| Current (@heroicons/react) | Replacement (lucide-react) |
|---------------------------|---------------------------|
| PlusIcon | Plus |
| TrashIcon | Trash2 |
| PencilIcon | Pencil |
| Bars3Icon | GripVertical |
| ChevronDownIcon | ChevronDown |
| ChevronRightIcon | ChevronRight |
| LinkIcon | Link |
| DocumentIcon | FileText |
| HomeIcon | Home |

## Components and Interfaces

### 1. Sidebar Component Update

**File**: `feannhien/src/components/admin/Sidebar.js`

**Changes**:
- Add new menu item to the `menuItems` array
- Import appropriate icon from lucide-react (Menu icon)
- Position the menu item logically (after "Media", before "Người dùng")

**Menu Item Structure**:
```javascript
{
  title: 'Menu',
  href: '/admin/menus',
  icon: Menu, // from lucide-react
}
```

### 2. Menu Management Page Icon Fix

**File**: `feannhien/src/app/admin/menus/page.js`

**Changes**:
- Replace import statement from `@heroicons/react/24/outline` to `lucide-react`
- Update all icon component names to lucide-react equivalents
- Ensure icon usage syntax matches lucide-react (className prop, size)

**Import Statement**:
```javascript
// Before
import { PlusIcon, TrashIcon, ... } from '@heroicons/react/24/outline';

// After
import { Plus, Trash2, Pencil, GripVertical, ChevronDown, ChevronRight, Link, FileText, Home } from 'lucide-react';
```

**Icon Usage Pattern**:
Both libraries use similar syntax, so minimal changes needed:
```javascript
// Both work the same way
<Plus className="w-5 h-5" />
```

## Data Models

No data model changes required. The existing Menu and MenuItem models in the backend are sufficient.

## Error Handling

### Build-time Errors
- **Issue**: Module not found error for @heroicons/react
- **Solution**: Replace with lucide-react imports
- **Validation**: Run `npm run build` to ensure no module resolution errors

### Runtime Errors
- No new runtime error handling needed
- Existing error handling in the menu management page remains unchanged

## Testing Strategy

### Manual Testing

1. **Sidebar Navigation**
   - Verify "Menu" item appears in admin sidebar
   - Click "Menu" item and verify navigation to `/admin/menus`
   - Verify active state highlighting when on menu page
   - Test on both desktop and mobile views

2. **Icon Display**
   - Verify all icons render correctly on menu management page
   - Check icon sizes and colors match the design
   - Verify icons in modals and buttons work correctly

3. **Build Verification**
   - Run `npm run build` in feannhien directory
   - Verify no module resolution errors
   - Verify no console warnings about missing dependencies

### Functional Testing

1. **Menu Management Functionality**
   - Create a new menu
   - Add menu items
   - Edit menu items
   - Delete menu items
   - Verify nested menu items work
   - Verify all existing functionality remains intact

## Implementation Notes

### Icon Size Consistency
- Sidebar icons use `w-5 h-5` (20px)
- Menu page icons should maintain existing sizes for consistency
- Button icons typically use `w-4 h-4` or `w-5 h-5`

### Positioning in Sidebar
The "Menu" item should be placed after "Media" and before "Người dùng" because:
- It's a content management feature (like Pages, Services, Gallery)
- It's not user management or settings
- Logical grouping with other content-related items

### No Backend Changes
- Backend API endpoints already exist and work correctly
- No database migrations needed
- No service layer changes required
