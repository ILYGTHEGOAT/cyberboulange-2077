#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
================================================================================
          CYBER-BOULANGE 3D - LE RENDERER ASCII QUANTIQUE v2077
================================================================================
Un moteur 3D temps réel écrit en Python pur sans aucune dépendance externe.
Affiche des viennoiseries en 3D projetée avec z-buffer et synthétise du son.
================================================================================
"""

import os
import sys
import math
import time
import wave
import struct
import random
import subprocess
import select
import termios
import tty

# Config & Constantes
WAV_KNEAD = "/tmp/cb_knead.wav"
WAV_CHIME = "/tmp/cb_chime.wav"

class CyberBake3D:
    def __init__(self):
        self.running = True
        self.model_type = "baguette" # baguette, croissant, donut
        self.angle_x = 0.0
        self.angle_y = 0.0
        self.angle_z = 0.0
        
        # Effets interactifs
        self.knead_factor = 1.0
        self.is_kneading = False
        self.knead_decay = 0.1
        self.color_mode = True # Use ANSI terminal colors
        
        # Synthétise les bruitages initiaux
        self.synthesize_sfx(WAV_KNEAD, 'knead')
        self.synthesize_sfx(WAV_CHIME, 'chime')

    def synthesize_sfx(self, filepath, sfx_type):
        """Génère un fichier WAV brut par synthèse mathématique."""
        sample_rate = 8000
        duration = 0.25 if sfx_type == 'chime' else 0.15
        num_samples = int(sample_rate * duration)
        
        try:
            with wave.open(filepath, 'w') as wav:
                wav.setnchannels(1) # mono
                wav.setsampwidth(2) # 16-bit
                wav.setframerate(sample_rate)
                
                for i in range(num_samples):
                    t = float(i) / sample_rate
                    if sfx_type == 'knead':
                        # Son de pétrissage : balayage de fréquence basse + bruit blanc
                        freq = 140.0 * (1.0 - t/duration) + 30.0
                        val = math.sin(2.0 * math.pi * freq * t)
                        # Ajout de bruit
                        val = 0.7 * val + 0.3 * (random.random() * 2.0 - 1.0)
                        # Amortissement exponentiel rapide
                        decay = math.exp(-7.0 * t / duration)
                        sample = int(val * decay * 30000)
                    elif sfx_type == 'chime':
                        # Carillon de réussite : accord arpégé Do-Mi-Sol (C5-E5-G5)
                        if t < duration * 0.33:
                            freq = 523.25 # C5
                        elif t < duration * 0.66:
                            freq = 659.25 # E5
                        else:
                            freq = 783.99 # G5
                        val = math.sin(2.0 * math.pi * freq * t)
                        decay = math.exp(-3.0 * t / duration)
                        sample = int(val * decay * 25000)
                    else:
                        sample = 0
                    
                    data = struct.pack('<h', sample)
                    wav.writeframesraw(data)
        except Exception:
            # Silencieux si échec d'écriture
            pass

    def play_sfx(self, filepath):
        """Joue le fichier audio en arrière-plan sans bloquer le rendu 3D."""
        try:
            # Utilise aplay sur Linux en mode silencieux (-q)
            subprocess.Popen(["aplay", "-q", filepath], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception:
            pass

    def get_points(self):
        """Génère la géométrie 3D selon le modèle actif et les forces appliquées."""
        points = [] # liste de tuples (x, y, z, nx, ny, nz)
        
        # Facteur d'inflation lié au pétrissage interactif
        inflation = self.knead_factor
        
        if self.model_type == "baguette":
            # Modélisation d'une Baguette : Ellipsoïde étiré avec rayures diagonales (les grignes)
            u_steps = 45
            theta_steps = 25
            for i in range(u_steps):
                # u va de -1.5 à 1.5 (longueur)
                u = -1.5 + (3.0 * i / u_steps)
                
                # Profil d'arrondi aux extrémités (tapering)
                profile = math.cos((u / 1.55) * (math.pi / 2.0))
                
                for j in range(theta_steps):
                    theta = (2.0 * math.pi * j) / theta_steps
                    
                    # Rayon de base de la baguette
                    r_base = 0.45 * profile * inflation
                    
                    # Simulation des grignes (fentes diagonales de cuisson)
                    # Si le point est sur le tracé de la grigne, on réduit légèrement le rayon
                    score_line = (u * 1.8 + theta) % (math.pi / 1.5)
                    is_score = (score_line < 0.22) and (abs(u) < 1.25)
                    
                    r = r_base * 0.82 if is_score else r_base
                    
                    # Coordonnées 3D
                    x = u
                    y = r * math.cos(theta)
                    z = r * math.sin(theta)
                    
                    # Vecteur normal approximé (pour l'ombrage 3D)
                    nx = 0.1 * u
                    ny = math.cos(theta)
                    nz = math.sin(theta)
                    
                    # Normalisation du vecteur normal
                    n_len = math.sqrt(nx*nx + ny*ny + nz*nz)
                    points.append((x, y, z, nx/n_len, ny/n_len, nz/n_len))
                    
        elif self.model_type == "croissant":
            # Modélisation d'un Croissant : Tore courbé en croissant et segmenté
            phi_steps = 50
            theta_steps = 25
            R0 = 0.95 # Rayon majeur du tore
            r0 = 0.35 # Rayon de la section (épaisseur)
            
            for i in range(phi_steps):
                # angle de courbure (phi) de -1.4 à 1.4 radians
                phi = -1.4 + (2.8 * i / phi_steps)
                
                # Section s'affinant vers les pointes
                profile = math.cos((phi / 1.45) * (math.pi / 2.0))
                
                # Cannelures du feuilletage (ribs)
                cannelure = 1.0 + 0.15 * math.sin(7.0 * phi)
                
                r = r0 * profile * cannelure * inflation
                
                for j in range(theta_steps):
                    theta = (2.0 * math.pi * j) / theta_steps
                    
                    # Formule du croissant courbé (Crescent torus)
                    x = (R0 + r * math.cos(theta)) * math.sin(phi)
                    y = (R0 + r * math.cos(theta)) * math.cos(phi) - R0 * 0.8
                    z = r * math.sin(theta)
                    
                    # Normales pour ombrage
                    nx = math.sin(phi) * math.cos(theta)
                    ny = math.cos(phi) * math.cos(theta)
                    nz = math.sin(theta)
                    n_len = math.sqrt(nx*nx + ny*ny + nz*nz)
                    
                    points.append((x, y, z, nx/n_len, ny/n_len, nz/n_len))
                    
        else: # Donut
            # Tore classique
            u_steps = 40
            v_steps = 20
            R = 0.8 * inflation
            r = 0.35 * inflation
            for i in range(u_steps):
                u = (2.0 * math.pi * i) / u_steps
                for j in range(v_steps):
                    v = (2.0 * math.pi * j) / v_steps
                    
                    x = (R + r * math.cos(v)) * math.cos(u)
                    y = (R + r * math.cos(v)) * math.sin(u)
                    z = r * math.sin(v)
                    
                    nx = math.cos(v) * math.cos(u)
                    ny = math.cos(v) * math.sin(u)
                    nz = math.sin(v)
                    
                    points.append((x, y, z, nx, ny, nz))
                    
        return points

    def render_frame(self, screen_w, screen_h):
        """Calcule, projette et génère le rendu ASCII de la frame courante."""
        # Initialise buffers
        zbuffer = [0.0] * (screen_w * screen_h)
        output = [' '] * (screen_w * screen_h)
        
        # Paramètres de projection
        K2 = 5.0 # Distance de l'objet à la caméra
        # Ajustement automatique du zoom en fonction de la taille de l'écran
        K1 = min(screen_w, screen_h) * 2.8
        
        # Vecteur de lumière (vient du haut-droit-avant)
        light_x = 0.5
        light_y = 1.0
        light_z = -1.0
        l_len = math.sqrt(light_x*light_x + light_y*light_y + light_z*light_z)
        lx, ly, lz = light_x/l_len, light_y/l_len, light_z/l_len
        
        # Trigonométrie des rotations
        cosX, sinX = math.cos(self.angle_x), math.sin(self.angle_x)
        cosY, sinY = math.cos(self.angle_y), math.sin(self.angle_y)
        cosZ, sinZ = math.cos(self.angle_z), math.sin(self.angle_z)
        
        points = self.get_points()
        
        for x, y, z, nx, ny, nz in points:
            # Rotation 3D de la coordonnée (Matrix multiplication développée)
            # R_z(R_y(R_x(P)))
            
            # 1. Rotation X
            xy = y * cosX - z * sinX
            xz = y * sinX + z * cosX
            
            # 2. Rotation Y
            yx = x * cosY + xz * sinY
            yz = -x * sinY + xz * cosY
            
            # 3. Rotation Z
            zx = yx * cosZ - xy * sinZ
            zy = yx * sinZ + xy * cosZ
            zz = yz
            
            # De même pour les normales
            nxy = ny * cosX - nz * sinX
            nxz = ny * sinX + nz * cosX
            nyx = nx * cosY + nxz * sinY
            nyz = -nx * sinY + nxz * cosY
            nzx = nyx * cosZ - nxy * sinZ
            nzy = nyx * sinZ + nxy * cosZ
            nzz = nyz
            
            # Profondeur z
            ooz = 1.0 / (zz + K2) # Inverse de la profondeur pour interpolation linéaire
            
            # Projection perspective
            xp = int(screen_w / 2.0 + K1 * ooz * zx * 1.5) # Le coefficient 1.5 compense le ratio largeur de caractère
            yp = int(screen_h / 2.0 + K1 * ooz * zy * 0.7) # Le coefficient 0.7 compense la hauteur de caractère
            
            # Vérification des coordonnées à l'écran
            if 0 <= xp < screen_w and 0 <= yp < screen_h:
                idx = xp + yp * screen_w
                
                # Calcul de la luminance (dot product avec la lumière)
                luminance = nzx * lx + nzy * ly + nzz * lz
                
                # Test de profondeur z-buffer
                if ooz > zbuffer[idx]:
                    zbuffer[idx] = ooz
                    
                    # Conversion de la luminance en caractère ASCII
                    lum_index = int((luminance + 1.0) / 2.0 * 11)
                    lum_index = max(0, min(11, lum_index))
                    chars = ".,-~:;=!*#$@"
                    char = chars[lum_index]
                    
                    # Stockage du caractère
                    output[idx] = char

        # Reconstruction de la chaîne de caractères à afficher
        lines = []
        for i in range(screen_h):
            row = "".join(output[i*screen_w : (i+1)*screen_w])
            
            # Application de couleurs ANSI en fonction du modèle et de l'intensité
            if self.color_mode:
                colored_row = ""
                for char in row:
                    if char == ' ':
                        colored_row += ' '
                    else:
                        # Couleur or/orange pour la baguette et le croissant, violet pour le donut
                        if self.model_type in ["baguette", "croissant"]:
                            if char in "@$#":
                                colored_row += f"\033[38;5;208m{char}\033[0m" # Orange vif
                            elif char in "*!=":
                                colored_row += f"\033[38;5;214m{char}\033[0m" # Or
                            else:
                                colored_row += f"\033[38;5;130m{char}\033[0m" # Brun cuit
                        else: # Donut
                            colored_row += f"\033[38;5;177m{char}\033[0m" # Rose néon
                lines.append(colored_row)
            else:
                lines.append(row)
                
        return "\n".join(lines)

    def draw_dashboard(self, w, h):
        """Dessine une interface cyberpunk sous le rendu 3D."""
        model_name = self.model_type.upper()
        # Calcule les statistiques factices à afficher
        rpm = int((1.0 / 0.05) * 0.5) # vitesse de rotation
        gluten = 85 + int(10 * math.sin(time.time()))
        temp = 210 + int(5 * math.cos(time.time() * 2))
        
        info_bar = f"\033[1;36m[CYBERBOULANGE 3D OS]\033[0m | Modèle: \033[1;33m{model_name}\033[0m | Temp: \033[31m{temp}°C\033[0m | Gluten: {gluten}%"
        controls = "\033[32m[ESPACE]\033[0m Pétrir | \033[32m[C]\033[0m Changer modèle | \033[32m[S]\033[0m Carillon | \033[32m[Q]\033[0m Quitter"
        
        print("\033[H", end="") # Curseur en haut à gauche
        print("\033[J", end="") # Efface tout
        
        # Affiche le rendu 3D au centre
        frame = self.render_frame(w, h - 5)
        print(frame)
        
        # Espaces de fin et affichage des tableaux de bord
        print("\n" + "=" * w)
        print(info_bar.center(w + 20)) # +20 pour compenser les caractères d'échappement couleur
        print(controls.center(w + 20))
        print("=" * w)

    def update_physics(self):
        """Met à jour les rotations et l'amortissement du pétrissage."""
        # Vitesse de rotation autonome
        self.angle_x += 0.07
        self.angle_y += 0.04
        self.angle_z += 0.02
        
        # Retour progressif du pétrissage à la normale (amortissement)
        if self.knead_factor > 1.0:
            self.knead_factor -= self.knead_decay
            if self.knead_factor < 1.0:
                self.knead_factor = 1.0

    def handle_input(self, char):
        """Traite les entrées clavier utilisateur."""
        if char == ' ':
            # Gonfle temporairement le modèle (pétrissage)
            self.knead_factor = 1.6
            self.play_sfx(WAV_KNEAD)
        elif char.lower() == 'c':
            # Alterne les modèles
            models = ["baguette", "croissant", "donut"]
            idx = (models.index(self.model_type) + 1) % len(models)
            self.model_type = models[idx]
            self.play_sfx(WAV_CHIME)
        elif char.lower() == 's':
            self.play_sfx(WAV_CHIME)
        elif char.lower() == 'q':
            self.running = False

def is_data():
    """Détecte s'il y a des entrées clavier en attente sur l'entrée standard."""
    return select.select([sys.stdin], [], [], 0) == ([sys.stdin], [], [])

def main():
    # Cache le curseur du terminal
    print("\033[?25l", end="")
    
    # Récupération de la configuration du terminal pour mode non-bloquant
    old_settings = termios.tcgetattr(sys.stdin)
    
    engine = CyberBake3D()
    
    try:
        # Configuration de l'entrée standard en mode brut (raw input)
        tty.setcbreak(sys.stdin.fileno())
        
        # Premier affichage
        term_w, term_h = os.get_terminal_size()
        # Ajuste la taille pour garder un rendu compact
        render_w = min(75, term_w)
        render_h = min(28, term_h)
        
        # Boucle principale
        while engine.running:
            # Gère les entrées clavier
            if is_data():
                char = sys.stdin.read(1)
                engine.handle_input(char)
                
            # Rafraîchit les dimensions de l'écran en cas de redimensionnement
            term_w, term_h = os.get_terminal_size()
            render_w = min(70, term_w - 2)
            render_h = min(26, term_h - 6)
            
            # Physique et affichage
            engine.update_physics()
            engine.draw_dashboard(render_w, render_h)
            
            # Fréquence de rafraîchissement stabilisée à ~25 FPS
            time.sleep(0.04)
            
    finally:
        # Restaure les paramètres par défaut du terminal
        termios.tcsetattr(sys.stdin, termios.TCSADRAIN, old_settings)
        # Réaffiche le curseur
        print("\033[?25h", end="")
        print("\n\033[1;32m[CyberBoulange 3D] Moteur arrêté avec succès. À bientôt artisan !\033[0m\n")

if __name__ == "__main__":
    main()
