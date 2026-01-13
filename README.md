# Default Date Slicer - PowerBI Custom Visual

> **"How many times did the business complain that the date slicer is not updated?"**  
> Stop hearing "we don't do default dates" — now you do! 🎯

A PowerBI date slicer that **automatically applies default dates** when your report loads. No more stale data, no more user complaints.

## 📥 [Download Latest Release](https://github.com/oyvinrog/defaultDateSlicer/releases/latest)

[![GitHub Release](https://img.shields.io/github/v/release/oyvinrog/defaultDateSlicer?style=for-the-badge&logo=github&label=Download%20Latest)](https://github.com/oyvinrog/defaultDateSlicer/releases/latest)

---

## ⚡ Quick Start (3 Steps)

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   1. IMPORT     │ ──▶  │   2. SELECT     │ ──▶  │    3. USE!      │
│                 │      │                 │      │                 │
│  ⋮ → Import     │      │  📄 Choose the  │      │  📅 Add date    │
│  visual from    │      │  .pbiviz file   │      │  field & go!    │
│  a file         │      │                 │      │                 │
└─────────────────┘      └─────────────────┘      └─────────────────┘
```

### Step 1: Import the Visual
1. In PowerBI Desktop, click **⋮** (three dots) in the Visualizations pane
2. Select **"Import a visual from a file"**

### Step 2: Select the File
1. Browse to `dist/defaultDateSlicer.pbiviz`
2. Click **Open** and accept the prompt

### Step 3: Use It!
1. Click the new **Default Date Slicer** icon
2. Drag any **date field** to the visual
3. ✅ **Done!** Dates auto-apply (today → 30 days back)

---

## 🎯 The Problem This Solves

| Before (Standard Slicer) | After (Default Date Slicer) |
|--------------------------|----------------------------|
| Opens with ALL dates or no filter | Opens with **last 30 days** automatically |
| Users must manually select dates | **Works immediately** on load |
| Stale reports confuse stakeholders | Always shows **current, relevant data** |

---

## Features

- **Smart Default Dates**: Automatically applies date range when first added to a report
  - "To" date defaults to current date
  - "From" date defaults to current date minus configurable number of days (default: 30)
- **Calendar Date Pickers**: User-friendly flatpickr calendar interface
- **Quick Presets**: One-click buttons for common date ranges:
  - Last 7 Days
  - Last 30 Days
  - Last 90 Days
  - Month to Date
  - Year to Date
- **Configurable**: Adjust default lookback period in PowerBI's format pane (1-3650 days)
- **Standard Slicer Behavior**: Works like built-in PowerBI slicers, filtering all connected visuals

---

## Installation

### Method 1: Import into PowerBI Desktop

1. Open PowerBI Desktop
2. Go to the **Visualizations** pane
3. Click the **"..."** (ellipsis) icon
4. Select **"Import a visual from a file"**
5. Browse to: `dist/defaultDateSlicer8300A1B261004C1B81DF704C6AB18C94.1.0.0.0.pbiviz`
6. Click **Open** and confirm the security warning
7. The visual will appear in your Visualizations pane

### Method 2: Organization-Wide Deployment

If you're a PowerBI admin, you can deploy this to your organization's visual store:

1. Go to PowerBI Admin Portal
2. Navigate to **Tenant settings** → **Custom visuals**
3. Upload the `.pbiviz` file
4. Approve the visual
5. All users in your organization can now access it

## Usage

### Adding the Visual to a Report

1. Click the **Default Date Slicer** icon in the Visualizations pane
2. Drag a **date field** from your data model to the "Date Field" well
3. The visual will automatically apply default dates (today and 30 days ago)
4. All connected visuals in your report will be filtered

### Selecting Dates

**Calendar Pickers:**
- Click the "From" or "To" input box
- Select a date from the calendar popup
- The filter updates immediately

**Quick Presets:**
- Click any preset button (e.g., "Last 7 Days")
- Both date inputs and the filter update automatically

### Configuring Default Lookback

1. Select the visual
2. Open the **Format** pane (paint roller icon)
3. Expand **Date Settings**
4. Adjust **Default Lookback Days** (e.g., 7, 90, 365)
5. Remove and re-add the visual to apply new defaults

## Development

### Prerequisites

- Node.js (v14 or later)
- npm (comes with Node.js)
- PowerBI Visual Tools: `npm install -g powerbi-visuals-tools`

### Project Structure

```
src/
├── visual.ts               # Main visual class (UI + logic)
├── dateRangeFilter.ts      # Advanced Filter API implementation
├── datePresets.ts          # Preset date calculations
├── dateSlicerSettings.ts   # Format pane settings
└── visualInterfaces.ts     # TypeScript interfaces

style/
└── visual.less             # Visual styles + flatpickr CSS

capabilities.json            # Visual capabilities & data roles
pbiviz.json                  # Visual metadata
```

### Building from Source

1. **Install dependencies:**
   ```bash
   cd defaultDateSlicer
   npm install
   ```

2. **Package the visual:**
   ```bash
   pbiviz package
   ```

   The `.pbiviz` file will be created in the `dist/` directory.

3. **Development mode (optional, requires certificate):**
   ```bash
   pbiviz start
   ```

   This starts a local server for live development testing.

### Customization

**Change Default Lookback Days:**
- Edit `src/dateSlicerSettings.ts`, line 10
- Change `value: 30` to your preferred default

**Add More Presets:**
- Edit `src/datePresets.ts`
- Add new preset objects to the `getPresets()` array
- Implement calculation functions following existing patterns

**Modify Styling:**
- Edit `style/visual.less`
- Change colors, fonts, spacing, etc.
- Rebuild with `pbiviz package`

## Technical Details

### Filter Implementation

Uses PowerBI Advanced Filter API with:
- **GreaterThanOrEqual** operator for "From" date
- **LessThanOrEqual** operator for "To" date (end of day: 23:59:59.999)
- **And** logical operator combining conditions
- ISO 8601 date format for filter values

### Default Date Behavior

- Applied once when visual first receives data
- Uses configurable lookback days from format pane
- Respects timezone of user's browser
- Sets time to midnight (00:00:00) for consistency

### Dependencies

- **powerbi-visuals-api**: PowerBI visual interface
- **powerbi-models**: Filter API models
- **powerbi-visuals-utils-formattingmodel**: Format pane utilities
- **flatpickr**: Lightweight date picker library (no jQuery required)

## Troubleshooting

### Visual doesn't appear after import

- Ensure you confirmed the security warning during import
- Check that the file extension is `.pbiviz`
- Try restarting PowerBI Desktop

### Filter not applying to other visuals

- Verify the date field is in the "Date Field" well
- Check that other visuals use the same date field
- Ensure the date field is in a proper date format

### Default dates not showing

- Make sure a date field is added to the visual
- Check the "Default Lookback Days" setting in format pane
- Try removing and re-adding the visual

### Dates showing in wrong timezone

- The visual uses the browser's timezone
- Dates are stored as midnight (00:00:00) in local time
- Filter applies to end of day (23:59:59.999) for "To" date

## Version History

### v1.0.0 (2026-01-13)
- Initial release
- Calendar date pickers with flatpickr
- 5 quick preset buttons
- Configurable default lookback days
- Advanced Filter API implementation

## License

MIT License - See project files for full license text.

