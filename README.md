# Brilho (xrandr)

Applet para o Cinnamon (Linux Mint) que ajusta o brilho de cada monitor com `xrandr`.
Mostra uma barra por monitor conectado.

## Instalação

```bash
git clone <url-do-repo> ~/.local/share/cinnamon/applets/brilho-xrandr@gabriel
```

Depois clique com o botão direito no painel, abra **Applets** e adicione **Brilho (xrandr)**.

## Uso

- Clique no ícone para abrir uma barra por monitor. Os monitores são detectados de novo toda vez que o menu abre.
- A barra vai de 0.1 até o **brilho máximo**: 1.3 por padrão. Para mudar, clique com o botão direito no applet e escolha **Configurar...**.

## Limitações

- O `xrandr --brightness` aplica um ajuste de gama por software, sem mexer na luz de fundo de verdade.
- Só funciona em sessão X11.
- O brilho não é salvo: ele volta a 1.0 depois de reiniciar ou fazer logout.

## Desenvolvimento

Para recarregar o applet depois de editar o código:

```bash
dbus-send --session --dest=org.Cinnamon.LookingGlass --type=method_call /org/Cinnamon/LookingGlass org.Cinnamon.LookingGlass.ReloadExtension string:'brilho-xrandr@gabriel' string:'APPLET'
```
