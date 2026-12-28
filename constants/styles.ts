import { StyleSheet } from "react-native";
import { Status } from "./data";

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  md: 12,
  pill: 9999,
} as const;

// Palet gelap sesuai DESIGN.md (PROMPT.md).
export const colorsDark = {
  canvas: "#000000",
  ink: "#f5f5f5",
  inkSubtle: "#8e8e8e",
  soft: "#1a1a1a",
  hairline: "#262626",
  primary: "#0a66ff",
  onPrimary: "#ffffff",
  open: "#ef4444",
  proses: "#f59e0b",
  selesai: "#27a644",
};

// Palet terang sesuai DESIGN.md (PROMPT.md).
export const colorsLight = {
  canvas: "#ffffff",
  ink: "#111111",
  inkSubtle: "#737373",
  soft: "#f2f3f5",
  hairline: "#e8e8e8",
  primary: "#0a66ff",
  onPrimary: "#ffffff",
  open: "#ef4444",
  proses: "#f59e0b",
  selesai: "#27a644",
};

// Tipe ini memastikan kedua palet selalu punya kunci yang sama.
export type Palet = typeof colorsDark;

// Semua style memakai palet aktif, jadi dibuat per tema.
export function buatStyles(colors: Palet) {
  return StyleSheet.create({
    safeAreaProvider: {
      flex: 1,
    },
    safeArea: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    screenContent: {
      padding: 16,
    },
    listContent: {
      paddingBottom: 24,
    },
    centeredContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      backgroundColor: colors.canvas,
    },
    loadingText: {
      marginTop: 8,
      color: colors.inkSubtle,
      fontSize: 12,
      fontWeight: "400",
    },
    emptyText: {
      marginVertical: 12,
      color: colors.inkSubtle,
      fontSize: 14,
      textAlign: "center",
    },
    pageTitle: {
      color: colors.ink,
      fontSize: 18,
      fontWeight: "600",
    },
    errorMessageText: {
      marginTop: 8,
      marginBottom: 16,
      color: colors.open,
      fontSize: 14,
      textAlign: "center",
    },
    errorRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 12,
    },
    errorText: {
      flexShrink: 1,
      color: colors.open,
      fontSize: 14,
    },
    notificationBanner: {
      marginHorizontal: 16,
      marginTop: 12,
      padding: 12,
      backgroundColor: colors.soft,
      borderRadius: radius.md,
    },
    notificationText: {
      color: colors.ink,
      fontSize: 14,
    },
    linkButton: {
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    linkText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },

    // Header beranda dan menu.
    homeHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      minHeight: 56,
      paddingHorizontal: 16,
    },
    brandRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    headerLogo: {
      width: 28,
      height: 28,
    },
    headerWordmark: {
      width: 128,
      height: 32,
    },
    homeHeaderActions: {
      flexDirection: "row",
      alignItems: "center",
    },
    iconButton: {
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    bellIconWrap: {
      width: 26,
      height: 26,
      alignItems: "center",
      justifyContent: "center",
    },
    bellUnreadDot: {
      position: "absolute",
      top: 0,
      right: 0,
      width: 10,
      height: 10,
      borderWidth: 2,
      borderColor: colors.canvas,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
    },
    modalRoot: {
      flex: 1,
    },
    modalBackdrop: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
    modalLayer: {
      flex: 1,
      alignItems: "flex-end",
      paddingRight: 16,
      paddingTop: 8,
    },
    menuPanel: {
      width: 244,
      backgroundColor: colors.soft,
      borderWidth: 1,
      borderColor: colors.hairline,
      borderRadius: radius.md,
      overflow: "hidden",
    },
    menuProfile: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    menuProfileAvatar: {
      width: 36,
      height: 36,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.canvas,
      borderRadius: radius.pill,
    },
    menuProfileText: {
      flex: 1,
    },
    menuName: {
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    menuRole: {
      marginTop: 4,
      color: colors.inkSubtle,
      fontSize: 12,
    },
    menuDivider: {
      height: 1,
      backgroundColor: colors.hairline,
    },
    menuItem: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.hairline,
    },
    menuItemText: {
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },

    // Beranda: composer, tab status, baris tiket.
    composer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.hairline,
    },
    composerAvatar: {
      width: 40,
      height: 40,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.soft,
      borderRadius: radius.pill,
    },
    composerPill: {
      flex: 1,
      height: 40,
      justifyContent: "center",
      paddingHorizontal: 16,
      backgroundColor: colors.soft,
      borderRadius: radius.pill,
    },
    composerPlaceholder: {
      color: colors.inkSubtle,
      fontSize: 14,
    },
    tabsRow: {
      flexDirection: "row",
      borderBottomWidth: 1,
      borderBottomColor: colors.hairline,
    },
    tabButton: {
      flex: 1,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
      borderBottomWidth: 2,
      borderBottomColor: "transparent",
    },
    tabButtonActive: {
      borderBottomColor: colors.ink,
    },
    tabText: {
      color: colors.inkSubtle,
      fontSize: 14,
      fontWeight: "600",
    },
    tabTextActive: {
      color: colors.ink,
    },
    ticketRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    avatarWrap: {
      width: 48,
      height: 48,
      position: "relative",
    },
    avatar: {
      width: 48,
      height: 48,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.soft,
      borderRadius: radius.pill,
    },
    statusDot: {
      position: "absolute",
      right: 0,
      bottom: 0,
      width: 10,
      height: 10,
      borderWidth: 3,
      borderColor: colors.canvas,
      borderRadius: radius.pill,
    },
    unreadDot: {
      position: "absolute",
      right: 0,
      bottom: 0,
      width: 10,
      height: 10,
      borderWidth: 3,
      borderColor: colors.canvas,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
    },
    rowContent: {
      flex: 1,
    },
    rowTitle: {
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    rowSubtitle: {
      marginTop: 4,
      color: colors.inkSubtle,
      fontSize: 12,
    },
    rowMeta: {
      marginLeft: 8,
      color: colors.inkSubtle,
      fontSize: 12,
    },

    // Form dan tombol.
    fieldSpacing: {
      marginBottom: 12,
    },
    input: {
      minHeight: 48,
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: colors.soft,
      borderRadius: radius.md,
      color: colors.ink,
      fontSize: 14,
    },
    descriptionInput: {
      minHeight: 96,
      textAlignVertical: "top",
    },
    inputLocked: {
      opacity: 0.6,
    },
    submitButton: {
      height: 48,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 16,
      backgroundColor: colors.primary,
      borderRadius: radius.md,
    },
    submitButtonDisabled: {
      opacity: 0.45,
    },
    submitText: {
      color: colors.onPrimary,
      fontSize: 14,
      fontWeight: "600",
    },
    buttonContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    secondaryButton: {
      height: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingHorizontal: 16,
      backgroundColor: colors.soft,
      borderRadius: radius.md,
    },
    secondaryText: {
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    deleteButton: {
      minHeight: 44,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    deleteText: {
      color: colors.open,
      fontSize: 14,
      fontWeight: "600",
    },

    // Buat tiket.
    reporterRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: 16,
    },
    reporterAvatar: {
      width: 40,
      height: 40,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.soft,
      borderRadius: radius.pill,
    },
    reporterText: {
      flex: 1,
    },
    reporterName: {
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    reporterSubtitle: {
      marginTop: 4,
      color: colors.inkSubtle,
      fontSize: 12,
    },
    categoryField: {
      marginBottom: 12,
    },
    categorySelector: {
      height: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      backgroundColor: colors.soft,
      borderRadius: radius.md,
    },
    categoryPlaceholderText: {
      color: colors.inkSubtle,
      fontSize: 14,
    },
    categorySelectedText: {
      color: colors.ink,
      fontSize: 14,
    },
    categoryOptions: {
      marginTop: 8,
      backgroundColor: colors.soft,
      borderRadius: radius.md,
      overflow: "hidden",
    },
    categoryOption: {
      minHeight: 44,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.hairline,
    },
    categoryOptionSelected: {
      backgroundColor: colors.hairline,
    },
    categoryOptionText: {
      color: colors.ink,
      fontSize: 14,
    },
    photoField: {
      marginBottom: 12,
    },
    photoActions: {
      flexDirection: "row",
      gap: 8,
    },
    photoAction: {
      flex: 1,
      height: 64,
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      backgroundColor: colors.soft,
      borderRadius: radius.md,
    },
    photoActionText: {
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    photoPreview: {
      position: "relative",
      marginTop: 12,
    },
    photoImage: {
      width: "100%",
      height: 180,
      borderRadius: radius.md,
    },
    photoRemove: {
      position: "absolute",
      top: 8,
      right: 8,
      width: 36,
      height: 36,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.soft,
      borderRadius: radius.pill,
    },
    formActions: {
      marginTop: 4,
      gap: 4,
    },

    // Detail tiket.
    detailHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    detailHeaderText: {
      flex: 1,
    },
    detailDescription: {
      marginTop: 8,
      color: colors.ink,
      fontSize: 14,
      lineHeight: 22,
    },
    detailBody: {
      marginTop: 8,
      color: colors.ink,
      fontSize: 14,
      lineHeight: 22,
    },
    detailSection: {
      marginTop: 16,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.hairline,
    },
    sectionHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    sectionHeaderTitle: {
      flex: 1,
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    sectionHeaderTime: {
      color: colors.inkSubtle,
      fontSize: 12,
    },
    responseEmpty: {
      marginTop: 8,
      color: colors.inkSubtle,
      fontSize: 14,
    },
    photoGridList: {
      marginTop: 12,
    },
    photoGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    photoThumbButton: {
      width: 160,
      height: 120,
      borderRadius: radius.md,
      overflow: "hidden",
    },
    photoThumb: {
      width: 160,
      height: 120,
      borderRadius: radius.md,
    },
    photoThumbError: {
      width: 160,
      height: 120,
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      padding: 8,
      backgroundColor: colors.soft,
      borderRadius: radius.md,
    },
    photoThumbErrorText: {
      color: colors.open,
      fontSize: 12,
      textAlign: "center",
    },
    photoSectionLabel: {
      marginTop: 4,
      marginBottom: 8,
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    detailNotice: {
      marginTop: 12,
      color: colors.inkSubtle,
      fontSize: 12,
      textAlign: "center",
    },
    detailSectionTitle: {
      marginTop: 24,
      marginBottom: 12,
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    detailFinished: {
      marginTop: 24,
      color: colors.inkSubtle,
      fontSize: 14,
    },
    detailSuccess: {
      marginTop: 12,
      color: colors.selesai,
      fontSize: 14,
    },
    detailSubTitle: {
      marginTop: 16,
      marginBottom: 4,
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    attachments: {
      gap: 12,
      marginTop: 16,
    },
    reminderRow: {
      flexDirection: "row",
      gap: 12,
      marginTop: 16,
    },
    reminderButton: {
      flex: 1,
      height: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingHorizontal: 8,
      backgroundColor: colors.soft,
      borderRadius: radius.md,
    },
    reminderText: {
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    detailActions: {
      marginTop: 16,
      gap: 12,
    },

    // Notifikasi.
    notificationRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    notificationContent: {
      flex: 1,
    },
    notificationBody: {
      marginTop: 4,
      color: colors.inkSubtle,
      fontSize: 12,
    },
    notificationTime: {
      marginLeft: 8,
      color: colors.inkSubtle,
      fontSize: 12,
    },

    // Kelola pengguna.
    userRow: {
      minHeight: 64,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    userRowDisabled: {
      opacity: 0.6,
    },
    roleOptions: {
      marginLeft: 60,
      marginRight: 16,
      marginBottom: 12,
      backgroundColor: colors.soft,
      borderRadius: radius.md,
      overflow: "hidden",
    },
    listError: {
      paddingHorizontal: 16,
      paddingTop: 12,
    },

    // Push notification.
    pushIntro: {
      color: colors.ink,
      fontSize: 14,
      lineHeight: 22,
    },
    pushLabel: {
      marginTop: 16,
      marginBottom: 8,
      color: colors.ink,
      fontSize: 14,
      fontWeight: "600",
    },
    pushTokenText: {
      color: colors.ink,
      fontSize: 14,
    },
    pushTokenPlaceholder: {
      color: colors.inkSubtle,
      fontSize: 14,
    },
    pushStatus: {
      marginTop: 12,
      color: colors.inkSubtle,
      fontSize: 12,
      textAlign: "center",
    },

    // Viewer foto full screen (selalu gelap di kedua tema).
    viewerRoot: {
      flex: 1,
      backgroundColor: colorsDark.canvas,
    },
    viewerHeader: {
      minHeight: 56,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 8,
      paddingVertical: 8,
    },
    viewerCloseButton: {
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    viewerHeaderSpacer: {
      width: 44,
      height: 44,
    },
    viewerTitle: {
      flex: 1,
      color: colorsDark.ink,
      fontSize: 16,
      fontWeight: "600",
      textAlign: "center",
    },
    viewerBody: {
      flex: 1,
    },
    viewerPage: {
      flexGrow: 1,
      flexShrink: 0,
      alignSelf: "stretch",
      alignItems: "center",
      justifyContent: "center",
    },
    viewerImage: {
      width: "100%",
      height: "100%",
    },
    viewerPageError: {
      padding: 24,
      color: colorsDark.inkSubtle,
      fontSize: 14,
      textAlign: "center",
    },
    viewerDotsList: {
      flexGrow: 0,
    },
    viewerDots: {
      flexGrow: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 10,
    },
    viewerDot: {
      width: 6,
      height: 6,
      borderRadius: radius.pill,
      backgroundColor: colorsDark.inkSubtle,
    },
    viewerDotActive: {
      backgroundColor: colorsDark.ink,
    },
    viewerFooter: {
      gap: 8,
      paddingHorizontal: 16,
      paddingBottom: 12,
    },
    viewerStatusBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      backgroundColor: colorsDark.soft,
      borderWidth: 1,
      borderColor: colorsDark.hairline,
      borderRadius: radius.md,
    },
    viewerStatusText: {
      flex: 1,
      fontSize: 14,
    },
    viewerStatusSuccessText: {
      color: colorsDark.selesai,
    },
    viewerStatusErrorText: {
      color: colorsDark.open,
    },
    viewerDownloadButton: {
      height: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingHorizontal: 16,
      backgroundColor: colorsDark.primary,
      borderRadius: radius.md,
    },
    viewerDownloadText: {
      color: colorsDark.onPrimary,
      fontSize: 14,
      fontWeight: "600",
    },
    viewerDownloadDisabled: {
      opacity: 0.45,
    },

    // Auth.
    authScrollContent: {
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: 24,
      paddingVertical: 32,
    },
    authContent: {
      width: "100%",
      maxWidth: 420,
      alignSelf: "center",
    },
    authBrand: {
      alignItems: "center",
      marginBottom: 24,
    },
    authMark: {
      width: 64,
      height: 64,
    },
    authWordmark: {
      width: 200,
      height: 50,
      marginTop: 8,
    },
    authSubtitle: {
      marginTop: 12,
      color: colors.inkSubtle,
      fontSize: 14,
      textAlign: "center",
    },
    authForm: {
      width: "100%",
      gap: 12,
    },
    authToggle: {
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 8,
    },
    authLoadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.canvas,
    },
    authErrorContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      backgroundColor: colors.canvas,
    },
    authErrorActions: {
      width: "100%",
      maxWidth: 320,
      gap: 12,
    },
  });
}

// Opsi header mengikuti palet aktif, tanpa shadow dan tanpa garis tebal.
export function buatHeaderOptions(colors: Palet) {
  return {
    headerStyle: { backgroundColor: colors.canvas },
    headerTintColor: colors.ink,
    headerTitleStyle: { color: colors.ink, fontSize: 18, fontWeight: "600" as const },
    headerShadowVisible: false,
    contentStyle: { backgroundColor: colors.canvas },
  };
}

// Ukuran halaman viewer mengikuti lebar layar tanpa inline style.
export function buatLebarHalamanViewer(lebar: number) {
  return StyleSheet.create({
    halaman: {
      width: lebar,
    },
  }).halaman;
}

// Warna titik status per status (sama di tema gelap dan terang).
export const STATUS_COLORS: Record<Status, string> = {
  Open: colorsDark.open,
  Proses: colorsDark.proses,
  Selesai: colorsDark.selesai,
};
