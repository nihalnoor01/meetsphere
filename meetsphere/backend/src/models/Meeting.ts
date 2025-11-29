import mongoose, { Document, Schema } from 'mongoose';

export interface IMeeting extends Document {
    roomId: string;
    host: mongoose.Types.ObjectId;
    participants: mongoose.Types.ObjectId[];
    recordingUrl?: string;
    createdAt: Date;
}

const meetingSchema = new Schema<IMeeting>({
    roomId: { type: String, required: true, unique: true },
    host: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    recordingUrl: { type: String }
}, {
    timestamps: true
});

const Meeting = mongoose.model<IMeeting>('Meeting', meetingSchema);
export default Meeting;
