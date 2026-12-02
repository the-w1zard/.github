export class ORC_SHOUT {
	c = {
		emerald: {
			10: "#002c22",
			9: "#004f3b",
			8: "#016630",
			7: "#007a55",
			6: "#009966",
			5: "#00bc7d",
		},
		blue: {
			10: "",
			9: "",
			8: "",
			7: "",
			6: "",
			5: "",
		},
	};
	t = {
		deep: {
			bg: "#020817",
			txt: "#f8fafc",
			size: 12,
			title_size: 14,
			title_txt: "#94a3b8",
			payload_key: "#a4ed2c",
			payload_value: "#f8fafc",
			font: "monospace",
			border: "2px solid #101727",
			borderRadius: "6px",
			padding: "8px 16px",
			svg: "",
		},
		vintage: {
			bg: "#001B29",
			txt: "#e9e1ba",
			size: 12,
			title_size: 14,
			title_txt: "#ada785",
			payload_key: "#29c3a0",
			payload_value: "#fafafa",
			font: "monospace",
			border: "2px solid #112932",
			borderRadius: "6px",
			padding: "8px 16px",
			svg: "",
		},
		error: {
			bg: "#09090B",
			txt: "#e7000b",
			size: 12,
			title_size: 14,
			title_txt: "#9f0712",
			payload_key: "#a4ed2c",
			payload_value: "#f8fafc",
			font: "monospace",
			border: "2px solid #e7000b",
			borderRadius: "6px",
			padding: "8px 16px",
			svg: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e7000b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
		},
		warn: {
			bg: "#09090B",
			txt: "#e17100",
			size: 12,
			title_size: 14,
			title_txt: "#973c00",
			payload_key: "#a4ed2c",
			payload_value: "#f8fafc",
			font: "monospace",
			border: "2px solid #e17100",
			borderRadius: "6px",
			padding: "8px 16px",
			svg: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e17100" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
		},
		success: {
			bg: "#09090B",
			txt: "#009966",
			size: 12,
			title_size: 14,
			title_txt: "#016630",
			payload_key: "#a4ed2c",
			payload_value: "#f8fafc",
			font: "monospace",
			border: "2px solid #009966",
			borderRadius: "6px",
			padding: "8px 16px",
			svg: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#009966" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/></svg>`,
		},
		info: {
			bg: "#09090B",
			txt: "#155dfc",
			size: 12,
			title_size: 14,
			title_txt: "#193cb8",
			payload_key: "#a4ed2c",
			payload_value: "#f8fafc",
			font: "monospace",
			border: "2px solid #155dfc",
			borderRadius: "6px",
			padding: "8px 16px",
			svg: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#155dfc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
		},
	};
	log(msg: string | string[], p?: any, theme = this.t.deep) {
		const isArray = Array.isArray(msg);
		const title = isArray ? msg[0] : msg;
		const paragraphs = isArray ? msg.slice(1) : [];

		// Build container style (background + border + padding)
		const containerStyle = `
              background: ${theme.bg};
              ${theme.border ? `border: ${theme.border};` : ""}
              ${theme.borderRadius ? `border-radius: ${theme.borderRadius};` : ""}
              ${theme.padding ? `padding: ${theme.padding};` : ""}
              font-family: ${theme.font};
              display: block;
              margin: 4px 0;
          `;

		// Build title style (with SVG if present)
		const titleWithIcon = theme?.svg ? `${theme?.svg} ${title}` : title;
		const titleStyle = `
              color: ${theme.title_txt};
              font-size: ${theme.title_size}px;
              font-weight: bold;
              font-family: ${theme.font};
              display: flex;
              align-items: center;
              gap: 8px;
          `;

		// Build paragraph style
		const paragraphStyle = `
              color: ${theme.txt};
              font-size: ${theme.size}px;
              font-family: ${theme.font};
              margin-top: 4px;
          `;

		// Build p key/value styles
		const keyStyle = `
              color: ${theme.payload_key};
              font-weight: bold;
              font-family: ${theme.font};
          `;
		const valueStyle = `
              color: ${theme.payload_value};
              font-family: ${theme.font};
          `;

		// Format p as key: value pairs
		let payloadStr = "";
		if (p && typeof p === "object") {
			const entries = Object.entries(p);
			payloadStr = entries.map(([key, value]) => `%c${key}: %c${JSON.stringify(value, null, 2)}`).join("\n");
		}

		// Build the final log
		const logParts = [`%c${titleWithIcon}`, ...paragraphs.map((p) => `%c${p}`), payloadStr ? `\n${payloadStr}` : ""].filter(Boolean).join("\n");

		const styles = [
			containerStyle + titleStyle, // Container + title combined
			...paragraphs.map(() => paragraphStyle),
			...(payloadStr ? [keyStyle, valueStyle] : []),
		];

		console.log(logParts, ...styles);
		// const dev_tools = get('DEVTOOLS_ACTIVE')
		// if (dev_tools === true) console.log(logParts, ...styles);
	}
}
