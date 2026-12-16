import React, { useState, useEffect } from "react";

/**
 * DoctorAvatar
 * Single reusable component for all doctor profile pictures across MediCare.
 * Automatically tries assigned image/avatar -> online fallbackUrl -> /doctors/default-doctor.png -> vector initials placeholder.
 */
export const DoctorAvatar = ({
  doctor = null,
  src = null,
  alt = null,
  size = "md",
  className = "",
  style = {},
  showStatus = false,
  status = null,
  onClick = null
}) => {
  // Determine pixel size from preset string or custom number
  const getSizePx = () => {
    if (typeof size === "number") return size;
    switch (size) {
      case "xs":
        return 28;
      case "sm":
        return 36;
      case "md":
        return 48;
      case "lg":
        return 60;
      case "xl":
        return 72;
      case "2xl":
        return 96;
      case "3xl":
        return 120;
      default:
        return 48;
    }
  };

  const px = getSizePx();
  const doctorName = doctor?.name || alt || "Doctor";

  // Derive initial source from doctor object or explicit src prop
  const initialSource =
    src || doctor?.image || doctor?.avatar || "/doctors/default-doctor.png";

  const [imgSrc, setImgSrc] = useState(initialSource);
  const [loadFailed, setLoadFailed] = useState(false);

  // Sync if prop changes
  useEffect(() => {
    const nextSrc = src || doctor?.image || doctor?.avatar || "/doctors/default-doctor.png";
    setImgSrc(nextSrc);
    setLoadFailed(false);
  }, [src, doctor?.image, doctor?.avatar]);

  const handleImgError = () => {
    // Stage 1 fallback: Try doctor.fallbackUrl if different from current
    if (doctor?.fallbackUrl && imgSrc !== doctor.fallbackUrl) {
      setImgSrc(doctor.fallbackUrl);
      return;
    }

    // Stage 2 fallback: Try default local doctor placeholder
    if (imgSrc !== "/doctors/default-doctor.png") {
      setImgSrc("/doctors/default-doctor.png");
      return;
    }

    // Stage 3 fallback: Show vector initials placeholder
    setLoadFailed(true);
  };

  const doctorStatus = status || doctor?.status || null;

  // Extract initials for fallback (e.g., "Dr. Sarah Jenkins" -> "SJ")
  const getInitials = () => {
    const cleanName = doctorName.replace(/^Dr\.\s*/i, "").trim();
    const parts = cleanName.split(" ").filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return (parts[0] || "DR").slice(0, 2).toUpperCase();
  };

  return (
    <div
      className={`doctor-avatar-container ${className}`}
      onClick={onClick}
      style={{
        position: "relative",
        width: `${px}px`,
        height: `${px}px`,
        flexShrink: 0,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: onClick ? "pointer" : "default",
        ...style
      }}
      title={doctorName}
    >
      {!loadFailed ? (
        <img
          src={imgSrc}
          alt={doctorName}
          onError={handleImgError}
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            objectFit: "cover",
            border: "2px solid var(--brand-primary)",
            background: "var(--bg-surface-subtle)",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
            display: "block"
          }}
          loading="lazy"
        />
      ) : (
        // Vector initials placeholder when all image sources fail
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--brand-primary) 0%, #1e40af 100%)",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "700",
            fontSize: `${Math.round(px * 0.38)}px`,
            border: "2px solid var(--brand-primary)",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
            letterSpacing: "0.05em",
            userSelect: "none"
          }}
        >
          {getInitials()}
        </div>
      )}

      {/* Online / Active status indicator dot */}
      {showStatus && doctorStatus && (
        <span
          className={`doctor-status-dot ${
            doctorStatus === "Active" ? "bg-emerald-500" : "bg-amber-500"
          }`}
          style={{
            position: "absolute",
            bottom: "0px",
            right: "0px",
            width: `${Math.max(10, Math.round(px * 0.22))}px`,
            height: `${Math.max(10, Math.round(px * 0.22))}px`,
            borderRadius: "50%",
            border: "2px solid var(--bg-surface)",
            boxShadow: "0 0 4px rgba(0,0,0,0.3)"
          }}
          title={`Status: ${doctorStatus}`}
        />
      )}
    </div>
  );
};

export default DoctorAvatar;
