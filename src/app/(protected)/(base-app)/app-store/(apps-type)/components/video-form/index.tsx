import FileInput from "@/ikon/components/file-input";
import { getTicket } from "@/ikon/utils/actions/auth";
import { FileinfoProps } from "@/ikon/utils/api/file-upload/type";
import { DOWNLOAD_URL } from "@/ikon/utils/config/urls";
import { Label } from "@/shadcn/ui/label";
import { LoaderCircle, Video, VideoOff } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Props {
  video?: FileinfoProps;
  onNewFileUpload: (...args: any) => void;
}

export default function VideoForm({ video, onNewFileUpload }: Props) {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [loadingPreview, setLoadingPreview] = useState<boolean>(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorOccured, setErrorOccured] = useState<boolean>(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      setVideoFile(file);
      onNewFileUpload(file);
    } else {
      setVideoFile(null);
    }
  };

  useEffect(() => {
    if (!videoFile) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(videoFile);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [videoFile]);

  useEffect(() => {
    if (!video) {
      return;
    }

    setLoadingPreview(true);

    const setUrl = async () => {
      try {
        const ticket = await getTicket();
        const url = `${DOWNLOAD_URL}?ticket=${ticket}&resourceId=${video.resourceId}&resourceName=${video.resourceName}&resourceType=${video.resourceType}`;
        setPreviewUrl(url);
        setLoadingPreview(false);
        setErrorOccured(false);
      } catch (error) {
        console.error(`Could not fetch video.`, error);
        toast.error(`Could not fetch video.`);
        setPreviewUrl(null);
        setLoadingPreview(false);
        setErrorOccured(true);
      }
    };

    setUrl();
  }, [video]);

  return (
    <div className='flex flex-col gap-4'>

      <div className='w-full flex flex-col gap-4'>
        <Label htmlFor="videoFile">
          Video File
        </Label>
        <FileInput
          id="videoFile"
          accept="video/*"
          fileNamePlaceholder="Upload video file"
          fileName={videoFile ? videoFile.name : ''}
          onChange={handleFileChange}
        />
      </div>

      {previewUrl ? (
        <div>
          <video
            controls
            src={previewUrl}
            className="w-full rounded-lg aspect-video mt-2 border"
            aria-label="Video preview"
          />
        </div>
      ) : loadingPreview ? (
        <div className="aspect-video flex flex-col items-center justify-center">
          <LoaderCircle className='animate-spin' />
        </div>
      ) : (
        <div className="aspect-video flex flex-col items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            {errorOccured ? (
              <>
                <VideoOff size={40} />
                <span>An error occured while fetching the video.</span>
              </>
            ) : (
              <>
                <Video size={40} />
                <span>Upload a video.</span>
              </>
            )}
          </div>
          <div className="w-full h-8"></div>
        </div>
      )}

    </div>
  );
}
