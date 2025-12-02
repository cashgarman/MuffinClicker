#!/usr/bin/env python3
"""
Simple Python HTTP Server for Muffin Clicker
Run with: python server.py
"""

import http.server
import socketserver
import os
import sys

PORT = int(os.environ.get('PORT', 3000))
HOST = '127.0.0.1'

# Change to the script's directory
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    """HTTP handler that suppresses log output for cleaner console"""

    def log_message(self, format, *args):
        # Only log errors and important messages
        if args[1] not in ['200', '304']:
            print(f"{args[0]} - {args[1]}")

    def end_headers(self):
        # Add CORS headers for local development
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()

def main():
    with socketserver.TCPServer((HOST, PORT), QuietHandler) as httpd:
        print('')
        print('========================================')
        print('   Muffin Clicker - Coffee Shop Sim')
        print('========================================')
        print('')
        print(f'Server running at: http://{HOST}:{PORT}/')
        print('')
        print('Press Ctrl+C to stop the server')
        print('')

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\nServer stopped.')
            sys.exit(0)

if __name__ == '__main__':
    main()
