"""PixelVault PXV1 single-image CLI; no network access during operation."""
import argparse
import getpass
import os
import struct
from pathlib import Path
from PIL import Image
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

MAX_PIXELS = 24_000_000
Image.MAX_IMAGE_PIXELS = MAX_PIXELS

def key(password, salt):
    if not password:
        raise ValueError("Password required")
    return PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt,
                      iterations=600_000).derive(password.encode("utf-8"))

def pack(data, name, password):
    name = name.encode("utf-8")
    if len(name) > 4096:
        raise ValueError("Filename too long")
    salt, iv = os.urandom(16), os.urandom(12)
    plain = struct.pack(">I", len(name)) + name + data
    header = b"PXV1" + struct.pack(">I", len(plain) + 16) + salt + iv
    return header + AESGCM(key(password, salt)).encrypt(iv, plain, header)

def unpack(packet, password):
    if len(packet) < 56 or packet[:4] != b"PXV1" or struct.unpack(">I", packet[4:8])[0] != len(packet)-36:
        raise ValueError("Invalid PXV1 packet")
    plain = AESGCM(key(password, packet[8:24])).decrypt(packet[24:36], packet[36:], packet[:36])
    if len(plain) < 4:
        raise ValueError("Invalid payload")
    n = struct.unpack(">I", plain[:4])[0]
    if n > 4096 or n > len(plain)-4:
        raise ValueError("Invalid filename")
    return plain[4:4+n].decode("utf-8"), plain[4+n:]

def pixels(path):
    with Image.open(path) as im:
        if im.width * im.height > MAX_PIXELS:
            raise ValueError("Image exceeds 24 megapixels")
        rgba = im.convert("RGBA")
        rgb = Image.new("RGB", im.size, "white")
        rgb.paste(rgba, mask=rgba.getchannel("A"))
        return rgb.size, bytearray(rgb.tobytes())

def embed(rgb, packet):
    if len(packet)*8 > len(rgb):
        raise ValueError("Image capacity exceeded")
    for i in range(len(packet)*8):
        rgb[i] = (rgb[i] & 254) | ((packet[i//8] >> (7-i%8)) & 1)

def read(rgb, n):
    if n*8 > len(rgb):
        raise ValueError("Truncated image")
    out = bytearray(n)
    for i in range(n*8):
        out[i//8] |= (rgb[i]&1) << (7-i%8)
    return bytes(out)

def extract(rgb):
    header = read(rgb,36)
    if header[:4] != b"PXV1":
        raise ValueError("CLI supports single-image PXV1 packets only")
    n = struct.unpack(">I",header[4:8])[0]
    if n < 20 or n > len(rgb)//8-36:
        raise ValueError("Invalid packet size")
    return read(rgb,36+n)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command",required=True)
    cap = sub.add_parser("capacity")
    cap.add_argument("image",type=Path)
    enc = sub.add_parser("encode")
    enc.add_argument("image",type=Path)
    enc.add_argument("file",type=Path)
    enc.add_argument("output",type=Path)
    dec = sub.add_parser("decode")
    dec.add_argument("image",type=Path)
    dec.add_argument("output",type=Path,help="Explicit output path; bundle packets are exported as raw bundles")
    args = parser.parse_args()
    try:
        size,rgb=pixels(args.image)
        if args.command=="capacity":
            print(len(rgb)//8,"raw bytes")
            return
        if args.output.exists():
            raise ValueError("Output already exists")
        password=getpass.getpass("Password: ")
        if args.command=="encode":
            if args.file.stat().st_size+56+len(args.file.name.encode("utf-8"))>len(rgb)//8:
                raise ValueError("Image capacity exceeded")
            embed(rgb,pack(args.file.read_bytes(),args.file.name,password))
            with args.output.open("xb") as f:
                Image.frombytes("RGB",size,bytes(rgb)).save(f,format="PNG")
        else:
            name,data=unpack(extract(rgb),password)
            with args.output.open("xb") as f:
                f.write(data)
            print("Recovered packet:",repr(name))
    except Exception as exc:
        parser.exit(1,f"PixelVault: {exc or 'Authentication failed'}\n")

if __name__=="__main__":
    main()
