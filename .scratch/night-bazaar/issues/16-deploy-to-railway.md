# 16: Deploy to Railway from a Docker Hub image

**What to build:** The game is reachable on the internet: the image built from the repo's Dockerfile is pushed to Docker Hub, and Railway pulls and runs that image, with HTTPS and WebSockets working so friends can join a Table from anywhere. Railway does not build the repo.

**Blocked by:** 01

**Status:** ready-for-human

- [x] The image built from the repo Dockerfile is pushed to Docker Hub, tagged `latest` (by `.github/workflows/docker.yml` since v0.29.0; the user chose `latest` over the `package.json` version)
- [ ] The Railway service runs that Docker Hub image, not a build of the repo
- [ ] The public URL serves the game over HTTPS and WebSocket play works
- [ ] Two browsers on different networks can play a Table together
