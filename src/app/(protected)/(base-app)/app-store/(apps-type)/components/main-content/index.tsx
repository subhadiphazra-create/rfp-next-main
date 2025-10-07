'use client'

import { AspectRatioWiseImagesProps, ImageCropperProvider, OriginalImageProps } from "@/ikon/components/image-cropper-upload";
import { ReactNode, useState } from "react";
import { AppStateProvider } from "../app-context";
import AppsToggle from "../apps-toggle";
import CreateAppButton from "../create-app";
import AppSearchByName from "../app-search";

export default function MainContent({ children }: Readonly<{ children: ReactNode }>) {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [uploadedImages, setUploadedImages] = useState<any>(null);
  const [aspectRatioWiseImages, setAspectRatioWiseImages] = useState<AspectRatioWiseImagesProps>();
  const [originalImage, setOriginalImage] = useState<OriginalImageProps>();

  const onCropperChange = (originalImage: OriginalImageProps, aspectRatioWiseImages: AspectRatioWiseImagesProps) => {
    setOriginalImage(originalImage);
    setAspectRatioWiseImages(aspectRatioWiseImages);
  };

  return (
    <AppStateProvider>
      <ImageCropperProvider
        uploadedImages={uploadedImages}
        onCropperChange={onCropperChange}
        modalOpen={isModalOpen}
        onModalOpenChange={setIsModalOpen}
      >

        <div className="flex flex-col gap-3 h-full">
          <div className="flex gap-3">
            <AppsToggle />
            <div className="ml-auto flex gap-3">
              <CreateAppButton />
              <AppSearchByName />
            </div>
          </div>
          <div className="flex-grow overflow-auto">
            {children}
          </div>
        </div>

      </ImageCropperProvider>
    </AppStateProvider>
  );
}
