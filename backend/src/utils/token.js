import jwt from 'jsonwebtoken';

const generateToken = async(userID) => {
    try {
        const token = await jwt.sign({ id: userID }, process.env.JWT_SECRET, { expiresIn: '7d' });
        return token;
    } catch (error) {
        console.error("Error generating token:", error);
        throw new Error("Token generation failed");
    }

}
export { generateToken };
