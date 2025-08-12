#!/usr/bin/env python3
"""
Servidor proxy simple para conectar el frontend con Prolog
Soluciona el problema CORS de manera definitiva

- Este proxy permite que el frontend  se comunique con el backend Prolog (puerto 8080) sin problemas de CORS.
- El proxy recibe las peticiones del frontend, las reenvía a Prolog, recibe la respuesta y la devuelve al frontend agregando los headers CORS necesarios.
"""

from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import urllib.request
import urllib.parse
import sys

class ProxyHandler(BaseHTTPRequestHandler):
    # Esta clase maneja las peticiones HTTP que llegan al proxy
    def do_OPTIONS(self):
        """
        Maneja peticiones OPTIONS que envía el navegador antes de una petición real.
        Sirve para verificar si el servidor permite CORS.
        """
        self.send_response(200)
        self.send_cors_headers()
        self.end_headers()
    
    def do_POST(self):
        """
        Maneja las peticiones POST del frontend
        1. Recibe los datos del frontend.
        2. Reenvía esos datos al backend Prolog.
        3. Recibe la respuesta de Prolog.
        4. Devuelve la respuesta al frontend agregando los headers CORS.
        """
        if self.path == '/diagnostico':
            try:
                # 1. Leer datos enviados por el frontend 
                content_length = int(self.headers['Content-Length'])
                post_data = self.rfile.read(content_length)
                print(f"📨 Recibido del frontend: {post_data.decode()}")

                # 2. Reenviar esos datos al backend Prolog (puerto 8080)
                prolog_url = 'http://localhost:8080/diagnostico'
                req = urllib.request.Request(
                    prolog_url,
                    data=post_data,
                    headers={'Content-Type': 'application/json'}
                )

                # 3. Esperar la respuesta de Prolog (el diagnóstico)
                with urllib.request.urlopen(req) as response:
                    prolog_response = response.read()
                    print(f"📨 Respuesta de Prolog: {prolog_response.decode()}")

                # 4. Devolver la respuesta al frontend, agregando los headers CORS
                self.send_response(200)
                self.send_cors_headers()
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(prolog_response)

            except Exception as e:
                print(f"❌ Error: {e}")
                # Si ocurre un error, responder con mensaje de error y headers CORS
                self.send_response(500)
                self.send_cors_headers()
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                error_response = json.dumps({"error": str(e)}).encode()
                self.wfile.write(error_response)
        else:
            # Si la ruta no es /diagnostico, responder 404 (no encontrado)
            self.send_response(404)
            self.end_headers()
    
    def send_cors_headers(self):
        """
        Agrega los headers CORS necesarios para que el navegador acepte la respuesta,
        aunque venga de un puerto diferente.
        """
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')

if __name__ == '__main__':
    # Punto de entrada principal del proxy
    port = 8081  # Puerto donde escucha el proxy
    server = HTTPServer(('localhost', port), ProxyHandler)
    print(f"🚀 Servidor proxy ejecutándose en http://localhost:{port}")
    print(f"🔗 Conectando Frontend (puerto 3000) ↔ Prolog (puerto 8080)")
    try:
        # El servidor queda a la espera de peticiones del frontend
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑 Servidor detenido")
        server.server_close()
