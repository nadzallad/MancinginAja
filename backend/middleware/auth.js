import jwt from "jsonwebtoken";

const JWT_SECRET = "mancingin-aja-secret-key";

export function verifyToken(request, reply, done) {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    return reply.status(401).send({ error: "Token required" });
  }

  const token = authHeader.replace("Bearer ", "");

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    request.user = decoded; // { userId }
    done();
  } catch (err) {
    reply.status(401).send({ error: "Invalid token" });
  }
}
