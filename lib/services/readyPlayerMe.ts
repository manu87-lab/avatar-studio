/**
 * Ready Player Me Integration Service
 * Handles avatar creation, customization, and model loading
 */

export interface ReadyPlayerMeConfig {
  subdomain?: string;
  bodyType?: "fullbody" | "halfbody";
  language?: string;
}

export interface AvatarModelData {
  modelUrl: string;
  thumbnailUrl?: string;
  gender?: string;
  bodyType?: string;
}

export class ReadyPlayerMeService {
  private baseUrl = "https://models.readyplayer.me";
  private apiUrl = "https://api.readyplayer.me";

  /**
   * Generate Ready Player Me iframe URL for avatar creation
   */
  generateIframeUrl(config: ReadyPlayerMeConfig = {}): string {
    const subdomain = config.subdomain || "demo";
    const bodyType = config.bodyType || "halfbody";
    const language = config.language || "en";

    return `https://${subdomain}.readyplayer.me/${language}/avatar?frameApi&bodyType=${bodyType}&clearCache`;
  }

  /**
   * Parse avatar URL from Ready Player Me postMessage event
   */
  parseAvatarUrl(url: string): string {
    // Ready Player Me returns URLs in format: https://models.readyplayer.me/[id].glb
    // Optionally with query params for customization
    return url;
  }

  /**
   * Get avatar GLB model URL
   */
  getModelUrl(avatarId: string, options: {
    useHalfBody?: boolean;
    useLowPoly?: boolean;
    morphTargets?: string[];
  } = {}): string {
    let url = `${this.baseUrl}/${avatarId}.glb`;

    const params = new URLSearchParams();

    if (options.useHalfBody) {
      params.append("bodyType", "halfbody");
    }

    if (options.useLowPoly) {
      params.append("lod", "1");
    }

    if (options.morphTargets && options.morphTargets.length > 0) {
      params.append("morphTargets", options.morphTargets.join(","));
    }

    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }

    return url;
  }

  /**
   * Get avatar thumbnail URL
   */
  getThumbnailUrl(avatarId: string, size: "sm" | "md" | "lg" = "md"): string {
    const sizes = {
      sm: "256",
      md: "512",
      lg: "1024",
    };

    return `${this.baseUrl}/${avatarId}.png?size=${sizes[size]}`;
  }

  /**
   * Fetch avatar metadata
   */
  async getAvatarMetadata(avatarId: string): Promise<any> {
    try {
      const response = await fetch(`${this.apiUrl}/v1/avatars/${avatarId}`, {
        headers: {
          "Content-Type": "application/json",
          ...(process.env.READY_PLAYER_ME_API_KEY && {
            Authorization: `Bearer ${process.env.READY_PLAYER_ME_API_KEY}`,
          }),
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch avatar metadata: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching avatar metadata:", error);
      throw error;
    }
  }

  /**
   * Validate avatar URL
   */
  isValidAvatarUrl(url: string): boolean {
    return url.startsWith(this.baseUrl) && (url.endsWith(".glb") || url.includes(".glb?"));
  }

  /**
   * Extract avatar ID from URL
   */
  extractAvatarId(url: string): string | null {
    const match = url.match(/models\.readyplayer\.me\/([a-zA-Z0-9-]+)\.glb/);
    return match ? match[1] : null;
  }

  /**
   * Create avatar from URL with viseme support for lip-sync
   */
  getAvatarWithVisemes(avatarId: string): string {
    return this.getModelUrl(avatarId, {
      morphTargets: [
        "viseme_sil",
        "viseme_PP",
        "viseme_FF",
        "viseme_TH",
        "viseme_DD",
        "viseme_kk",
        "viseme_CH",
        "viseme_SS",
        "viseme_nn",
        "viseme_RR",
        "viseme_aa",
        "viseme_E",
        "viseme_I",
        "viseme_O",
        "viseme_U",
      ],
    });
  }
}

export const readyPlayerMeService = new ReadyPlayerMeService();
