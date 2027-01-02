# KittyBooth Custom SVG Icon Registry

**Iron Rule:** Every interactive function has its own unique hand-drawn SVG component in `src/components/icons/` (`viewBox="0 0 24 24"`). Never install external icon libraries (`lucide-react`, `heroicons`, `react-icons`) and never reuse one icon across two distinct functions.

## Tier 1 — Duotone Cat-Accented Icons (Nav, Landing, Tabs, Bento Cards)
Driven by CSS variables (`--ni-main`, `--ni-soft`, `--ni-cut`, `--ni-eye`) with `.ni-icon` hover lift and `.ni-ears` hover ear-wiggle.

| File | Component | Dedicated Function |
| --- | --- | --- |
| `StudioCameraNavIcon.tsx` | `StudioCameraNavIcon` | Primary Studio Capture navigation / CTA |
| `GalleryAlbumNavIcon.tsx` | `GalleryAlbumNavIcon` | "Ảnh đã chụp" local gallery navigation / card |
| `FrameCatalogNavIcon.tsx` | `FrameCatalogNavIcon` | Frame catalog / Khung ảnh navigation / tab |
| `AdminShieldNavIcon.tsx` | `AdminShieldNavIcon` | Admin dashboard portal navigation / header badge |
| `AdminCategoriesTabIcon.tsx` | `AdminCategoriesTabIcon` | Admin Categories management tab |
| `AdminStickersTabIcon.tsx` | `AdminStickersTabIcon` | Admin Stickers management tab |
| `AdminPosesTabIcon.tsx` | `AdminPosesTabIcon` | Admin Poses management tab |
| `LandingStepShootIcon.tsx` | `LandingStepShootIcon` | Landing 3-step guide: Step 1 Capture / Mix Mode |
| `LandingStepDecorIcon.tsx` | `LandingStepDecorIcon` | Landing 3-step guide: Step 2 Frame, filter, text & stickers |
| `LandingStepPrintIcon.tsx` | `LandingStepPrintIcon` | Landing 3-step guide: Step 3 Print Reveal, HD, Story & QR |
| `AppUpdateIcon.tsx` | `AppUpdateIcon` | Auto-update status pill, check button & changelog trigger |

## Tier 2 — Crisp `2.2px` Rounded-Stroke Icons (Camera/Editor Toolbar & UI Chrome)
Driven by `currentColor`, `strokeWidth={2.2}`, `strokeLinecap="round"`, `strokeLinejoin="round"`.

| File | Component | Dedicated Function |
| --- | --- | --- |
| `CloseModalIcon.tsx` | `CloseModalIcon` | Close dialog / modal panel button |
| `DismissToastIcon.tsx` | `DismissToastIcon` | Dismiss toast notification button |
| `ToastSuccessIcon.tsx` | `ToastSuccessIcon` | Success toast badge |
| `ToastErrorIcon.tsx` | `ToastErrorIcon` | Error toast badge |
| `ToastWarningIcon.tsx` | `ToastWarningIcon` | Warning toast badge |
| `ToastInfoIcon.tsx` | `ToastInfoIcon` | Info toast badge |
| `RetryActionIcon.tsx` | `RetryActionIcon` | Retry failed load / error boundary recovery |
| `ReturnHomeIcon.tsx` | `ReturnHomeIcon` | Navigate back to home from 404 / error / login |
| `OfflineCloudIcon.tsx` | `OfflineCloudIcon` | Offline status banner indicator |
| `GoogleSignInIcon.tsx` | `GoogleSignInIcon` | Admin Google OAuth login action |
| `AdminSignOutIcon.tsx` | `AdminSignOutIcon` | Admin logout action |
| `HealthPulseIcon.tsx` | `HealthPulseIcon` | Live DB & R2 system health indicator |
| `SearchCatalogIcon.tsx` | `SearchCatalogIcon` | Search input icon in Admin catalog filters |
| `FilterUnverifiedIcon.tsx` | `FilterUnverifiedIcon` | Quick filter toggle for unverified frames |
| `VerifiedBadgeIcon.tsx` | `VerifiedBadgeIcon` | Verified frame status badge |
| `PendingBadgeIcon.tsx` | `PendingBadgeIcon` | Pending / unverified frame status badge |
| `AddItemIcon.tsx` | `AddItemIcon` | Create new Frame / Category / Sticker primary action |
| `EditSlotsIcon.tsx` | `EditSlotsIcon` | Open Konva Visual Slot Editor for a frame |
| `EditRecordIcon.tsx` | `EditRecordIcon` | Edit metadata on Frame / Category / Sticker row |
| `DeleteRecordIcon.tsx` | `DeleteRecordIcon` | Delete record action opening confirmation dialog |
| `UploadAssetIcon.tsx` | `UploadAssetIcon` | Dropzone asset upload prompt |
| `SelectChevronIcon.tsx` | `SelectChevronIcon` | Custom Radix Select dropdown chevron |
| `SelectCheckIcon.tsx` | `SelectCheckIcon` | Custom Radix Select selected checkmark |
| `SaveChangesIcon.tsx` | `SaveChangesIcon` | Save draft action in Slot Editor |
| `ApproveFrameIcon.tsx` | `ApproveFrameIcon` | Save & verify frame (`is_verified = true`) action |
| `AddSlotIcon.tsx` | `AddSlotIcon` | Add a new photo slot in Konva Slot Editor |
| `RemoveSlotIcon.tsx` | `RemoveSlotIcon` | Remove selected slot in Konva Slot Editor |
| `MoveSlotUpIcon.tsx` | `MoveSlotUpIcon` | Move slot index earlier in order |
| `MoveSlotDownIcon.tsx` | `MoveSlotDownIcon` | Move slot index later in order |
| `PreviewSampleIcon.tsx` | `PreviewSampleIcon` | Toggle 2-layer 2.5% bleed sample photo preview |
| `BackToListIcon.tsx` | `BackToListIcon` | Return from Konva Slot Editor to Admin list |
| `ResetRotationIcon.tsx` | `ResetRotationIcon` | Reset selected slot rotation back to `0°` |
| `PrevPageIcon.tsx` | `PrevPageIcon` | Table pagination previous page button |
| `NextPageIcon.tsx` | `NextPageIcon` | Table pagination next page button |
| `FlipCameraIcon.tsx` | `FlipCameraIcon` | Switch between front and rear camera in Studio Capture |
| `FillLightIcon.tsx` | `FillLightIcon` | Toggle screen edge fill light in Studio Capture |
| `LevelerGuideIcon.tsx` | `LevelerGuideIcon` | Toggle horizon leveler guide in Studio Capture |
| `GridOverlayIcon.tsx` | `GridOverlayIcon` | Toggle 3x3 composition grid in Studio Capture |
| `TimerCountdownIcon.tsx` | `TimerCountdownIcon` | Cycle countdown shutter timer (3s/5s/10s/off) |
| `MirrorFlipIcon.tsx` | `MirrorFlipIcon` | Toggle horizontal mirror preview & capture |
| `BeautySparkleIcon.tsx` | `BeautySparkleIcon` | Open Level-1 WebGL Beauty bottom sheet |
| `RecordVideoIcon.tsx` | `RecordVideoIcon` | Start/stop behind-the-scenes MediaRecorder video |
| `PoseGuideIcon.tsx` | `PoseGuideIcon` | Cycle solo/couple/group pose guide silhouettes |
| `SoundOnIcon.tsx` | `SoundOnIcon` | Sound active indicator & mute toggle |
| `SoundMutedIcon.tsx` | `SoundMutedIcon` | Sound muted indicator & unmute toggle |
| `ExpandToolbarIcon.tsx` | `ExpandToolbarIcon` | Expand/collapse right vertical capture toolbar |
| `UploadSlotPhotoIcon.tsx` | `UploadSlotPhotoIcon` | Mix Mode upload photo from device gallery |
| `RetakeShotIcon.tsx` | `RetakeShotIcon` | Mark specific captured slot for retake |
| `DeleteShotIcon.tsx` | `DeleteShotIcon` | Remove a single captured shot from strip |
| `GhostOverlayIcon.tsx` | `GhostOverlayIcon` | Toggle translucent Idol Ghost Overlay in Flow B |
| `FramePickerIcon.tsx` | `FramePickerIcon` | Open frame picker bottom sheet in Flow B |
| `LayoutModeIcon.tsx` | `LayoutModeIcon` | Open Flow A layout & Shoot Extra bottom sheet |
| `ProceedEditorIcon.tsx` | `ProceedEditorIcon` | Proceed from Capture to Studio Editor |
| `DownloadClipIcon.tsx` | `DownloadClipIcon` | Download recorded behind-the-scenes video clip |
| `CameraPermissionIcon.tsx` | `CameraPermissionIcon` | Request camera permission CTA on Pre-prompt |
| `EditorBackCaptureIcon.tsx` | `EditorBackCaptureIcon` | Return from Studio Editor back to Capture screen |
| `EditorFrameTabIcon.tsx` | `EditorFrameTabIcon` | Studio Editor bottom dock "Khung ảnh" tab |
| `EditorSlotsTabIcon.tsx` | `EditorSlotsTabIcon` | Studio Editor bottom dock "Ô ảnh" tab |
| `EditorFilterTabIcon.tsx` | `EditorFilterTabIcon` | Studio Editor bottom dock "Bộ lọc" tab |
| `EditorTextTabIcon.tsx` | `EditorTextTabIcon` | Studio Editor bottom dock "Chữ Aa" tab |
| `EditorStickerTabIcon.tsx` | `EditorStickerTabIcon` | Studio Editor bottom dock "Sticker" tab |
| `EditorDateTabIcon.tsx` | `EditorDateTabIcon` | Studio Editor bottom dock "Ngày chụp" tab |
| `ExportPrintIcon.tsx` | `ExportPrintIcon` | Studio Editor primary "In ảnh / Xuất" CTA button |
| `SwapSlotsIcon.tsx` | `SwapSlotsIcon` | Swap photos between two frame slots in Editor |
| `ResetSlotCropIcon.tsx` | `ResetSlotCropIcon` | Reset pan & zoom crop on selected slot |
| `TrashDropZoneIcon.tsx` | `TrashDropZoneIcon` | Drag-to-trash deletion zone for Sticker & Text layers |
| `LayerScaleRotateIcon.tsx` | `LayerScaleRotateIcon` | Corner drag handle to scale & rotate active Sticker/Text |
| `LoadMoreFramesIcon.tsx` | `LoadMoreFramesIcon` | Paginated "Tải thêm khung" catalog action |
| `BasicColorPaletteIcon.tsx` | `BasicColorPaletteIcon` | Basic Frame pastel color & pattern picker section header |
| `AddTextLayerIcon.tsx` | `AddTextLayerIcon` | Add a new Vietnamese `Aa` text layer in Editor |
| `DeleteLayerIcon.tsx` | `DeleteLayerIcon` | Delete currently selected Text or Sticker layer |
| `DownloadHdIcon.tsx` | `DownloadHdIcon` | Save exported 2x HD PNG strip to device |
| `StoryExportIcon.tsx` | `StoryExportIcon` | Open/export 9:16 Story layout (1080×1920) |
| `QuickShareIcon.tsx` | `QuickShareIcon` | Share exported strip via native Web Share API |
| `QrTransferIcon.tsx` | `QrTransferIcon` | Generate 24h temporary R2 QR code transfer |
| `CopyLinkIcon.tsx` | `CopyLinkIcon` | Copy 24h temporary QR download URL to clipboard |
| `NewSessionIcon.tsx` | `NewSessionIcon` | Start a brand-new photobooth session after printing |
| `ClearGalleryIcon.tsx` | `ClearGalleryIcon` | Clear all locally saved captures in IndexedDB Gallery |
| `PrivacyShieldIcon.tsx` | `PrivacyShieldIcon` | Private local browser storage indicator badge |
| `FaqPlusIcon.tsx` | `FaqPlusIcon` | Expand/collapse toggle icon on Landing FAQ accordion items |
| `ArrowRightPillIcon.tsx` | `ArrowRightPillIcon` | Directional arrow inside Landing Pill CTA badges |
| `PawTrailDecorIcon.tsx` | `PawTrailDecorIcon` | Decorative paw-print trail accent on Landing Page |
| `CameraShutterIcon.tsx` | `CameraShutterIcon` | Primary shutter capture icon in Studio Capture |
| `ShutterStopIcon.tsx` | `ShutterStopIcon` | Stop active auto-sequence capture button icon |
| `BoothSettingsIcon.tsx` | `BoothSettingsIcon` | Open photobooth capture settings popover/sheet |
| `AutoSequenceIcon.tsx` | `AutoSequenceIcon` | Toggle hands-free auto-sequence burst capture on Mobile |
| `ZoomPoseIcon.tsx` | `ZoomPoseIcon` | Expand PiP pose reference card into zoom lightbox modal |
| `AdminSubmissionsTabIcon.tsx` | `AdminSubmissionsTabIcon` | Admin "Khung đóng góp" moderation tab (Tier-1 duotone cat-ear inbox) |
| `ZoomInPoseIcon.tsx` | `ZoomInPoseIcon` | Zoom in (+) control inside interactive Pose lightbox viewer |
| `ZoomOutPoseIcon.tsx` | `ZoomOutPoseIcon` | Zoom out (-) control inside interactive Pose lightbox viewer |
| `MoreSlotActionsIcon.tsx` | `MoreSlotActionsIcon` | Three-dot action menu trigger on mobile shot slot cards |
| `GitBranchBadgeIcon.tsx` | `GitBranchBadgeIcon` | Git branch & commit hash badge in auto-update changelog |
| `PhotoSlotBadgeIcon.tsx` | `PhotoSlotBadgeIcon` | Kitty photo-slot number badge |
| `DeleteAllShotsIcon.tsx` | `DeleteAllShotsIcon` | Clear all photos in current capture only, confirmation dialog |

| `QuickSlotApprovalIcon.tsx` | `QuickSlotApprovalIcon` | Admin quick approve existing frame slots |
| `BulkSlotApprovalIcon.tsx` | `BulkSlotApprovalIcon` | Admin confirm batch approval of filtered existing slots |

### Community photos (2026-12-27 DEV)
- `CommunityPublishIcon` — post final photo to community (duotone).
- `CommunityEntranceIcon` — homepage entrance to community (duotone).
- `CommunityLikeIcon` — heart/undo heart (stroke, active fill).
- `CommunityShareLinkIcon` — share post URL (stroke).
- `CommunityReportIcon` — report a public post (stroke).
- `CommunityOwnPostsIcon` — manage own submissions without login (stroke).
- `AdminCommunityTabIcon` — moderation navigation (duotone).

### Stack gallery (local memory box)
- `GalleryGridViewIcon`: GalleryGridView.
- `GalleryStackViewIcon`: GalleryStackView.
- `StackPinIcon`: StackPin.
- `StackPushpinArtwork`: Realistic decorative thumbtack on pinned Stack photos; not a control.
- `StackShuffleIcon`: StackShuffle.
- `StackTiltIcon`: StackTilt.
- `StackPauseIcon`: StackPause.
- `StackResumeIcon`: StackResume.
- `StackBackgroundIcon`: StackBackground.
- `StackInspectIcon`: StackInspect.

- `CameraSourceIcon`: choose camera hardware source (integrated / USB / capture card), distinct from front/back flip.

- `CameraRefreshIcon`: refresh the camera device list in mobile settings.

| `StackAlbumMenuIcon.tsx` | Menu quản lý Hộp kỷ niệm, ba chấm tai mèo |

### Face Effects & 3D AR Accessories (2027-01)
| File | Component | Dedicated Function |
| --- | --- | --- |
| `FaceEffectIcon.tsx` | `FaceEffectIcon` | Capture Face Effects ("Hiệu ứng") trigger (Tier-1 duotone cat) |
| `FaceAccessoryIcon.tsx` | `FaceAccessoryIcon` | Capture 3D AR Accessories ("Phụ kiện") trigger (Tier-1 duotone cat) |
| `EditorEffectTabIcon.tsx` | `EditorEffectTabIcon` | Studio Editor "Hiệu ứng" dock tab |
| `EditorAccessoryTabIcon.tsx` | `EditorAccessoryTabIcon` | Studio Editor "Phụ kiện" dock tab |
| `ZoneHeadTopIcon.tsx` | `ZoneHeadTopIcon` | Accessory zone tab "Đầu & Tóc" (`head_top`) |
| `ZoneEyesIcon.tsx` | `ZoneEyesIcon` | Accessory zone tab "Mắt" (`eyes`) |
| `ZoneNeckMouthIcon.tsx` | `ZoneNeckMouthIcon` | Accessory zone tab "Cổ & Miệng" (`neck_mouth`) |
| `ZoneCheeksNoseIcon.tsx` | `ZoneCheeksNoseIcon` | Accessory zone tab "Da mặt" (`cheeks_nose`) |
| `ApplyAllSlotsIcon.tsx` | `ApplyAllSlotsIcon` | Editor "Áp cho tất cả ô" bulk apply button |
| `AdminFaceEffectsTabIcon.tsx` | `AdminFaceEffectsTabIcon` | Admin "Hiệu ứng" management tab (Tier-1 duotone cat) |
| `AdminFaceAccessoriesTabIcon.tsx` | `AdminFaceAccessoriesTabIcon` | Admin "Phụ kiện" management tab (Tier-1 duotone cat) |
