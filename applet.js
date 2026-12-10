const Applet = imports.ui.applet;
const PopupMenu = imports.ui.popupMenu;
const Settings = imports.ui.settings;
const Util = imports.misc.util;
const GLib = imports.gi.GLib;

const MIN = 0.1; // nunca deixa a tela totalmente preta

class BrilhoApplet extends Applet.IconApplet {
    constructor(metadata, orientation, panelHeight, instanceId) {
        super(orientation, panelHeight, instanceId);
        this.set_applet_icon_symbolic_name("display-brightness-symbolic");
        this.set_applet_tooltip("Brilho dos monitores");

        this.settings = new Settings.AppletSettings(this, metadata.uuid, instanceId);
        this.settings.bind("max-brightness", "maxBrightness", () => this._build());

        this.menuManager = new PopupMenu.PopupMenuManager(this);
        this.menu = new Applet.AppletPopupMenu(this, orientation);
        this.menuManager.addMenu(this.menu);
    }

    // Lê monitores conectados e brilho atual: [{name, value}]
    _monitors() {
        let [ok, out] = GLib.spawn_command_line_sync("xrandr --current --verbose");
        if (!ok) return [];
        let list = [], cur = null;
        for (let line of imports.byteArray.toString(out).split("\n")) {
            let m = line.match(/^(\S+) connected/);
            if (m) { cur = { name: m[1], value: 1 }; list.push(cur); continue; }
            if (/^\S/.test(line)) { cur = null; continue; }
            let b = line.match(/^\s+Brightness:\s+([\d.]+)/);
            if (b && cur) cur.value = parseFloat(b[1]);
        }
        return list;
    }

    _build() {
        this.menu.removeAll();
        let max = this.maxBrightness;
        for (let mon of this._monitors()) {
            let value = Math.min(Math.max(mon.value, MIN), max);
            let label = new PopupMenu.PopupMenuItem("", { reactive: false });
            let slider = new PopupMenu.PopupSliderMenuItem((value - MIN) / (max - MIN));
            let setLabel = v => label.label.set_text(`${mon.name}: ${Math.round(v * 100)}%`);
            setLabel(value);

            slider.connect("value-changed", (s, pos) => {
                let v = MIN + pos * (max - MIN);
                setLabel(v);
                Util.spawn(["xrandr", "--output", mon.name, "--brightness", v.toFixed(2)]);
            });

            this.menu.addMenuItem(label);
            this.menu.addMenuItem(slider);
        }
    }

    on_applet_clicked() {
        if (!this.menu.isOpen) this._build(); // redetecta monitores ao abrir
        this.menu.toggle();
    }
}

function main(metadata, orientation, panelHeight, instanceId) {
    return new BrilhoApplet(metadata, orientation, panelHeight, instanceId);
}
