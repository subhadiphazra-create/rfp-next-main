"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Button } from "@/shadcn/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shadcn/ui/dialog";
import { Input } from "@/shadcn/ui/input";
import { Label } from "@/shadcn/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shadcn/ui/select";
import { Form } from "@/shadcn/ui/form";
import { rfpUpload } from "../../../../_utils/buyer/home/invoke-rfp-upload-data";
import { useState } from "react";
import departmentsData from "../../../../_utils/common/departments";
import Countries from "../../../../_utils/common/country";

const rfpSchema = z.object({
  rfpTitle: z.string().min(1, "RFP Title is required"),
  rfpDeadline: z.string().min(1, "RFP Deadline is required"),
  department: z.string().min(1, "Department is required"),
  sector: z.string().min(1, "Sector is required"),
  product_service: z.string().min(1, "Product/Service is required"),
  country: z.string().min(1, "Country is required"),
  file: z.instanceof(File, { message: "Please select a file" }),
});

interface RfpFormValues {
  rfpTitle: string;
  rfpDeadline: string;
  department: string;
  sector: string;
  product_service: string;
  country: string;
  file: File;
}

interface RfpProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OpenRfpModal({ isOpen, onClose }: RfpProps) {
  const router = useRouter();
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedSector, setSelectedSector] = useState("");
  const [availableSectors, setAvailableSectors] = useState<string[]>([]);
  const [availableProducts, setAvailableProducts] = useState<string[]>([]);

  const form = useForm<RfpFormValues>({
    resolver: zodResolver(rfpSchema),
  });

  const handleGenerateUUID = () => {
    return crypto.randomUUID();
  };

  const handleDepartmentChange = (value: string) => {
    setSelectedDepartment(value);
    const department = departmentsData.find((d) => d.department === value);
    if (department) {
      setAvailableSectors(department.sectors);
      setAvailableProducts(department.productsServices); // Show all products for the department
    } else {
      setAvailableSectors([]);
      setAvailableProducts([]);
    }
    setSelectedSector(""); // Reset sector
    // Clear form values for dependent fields
    form.setValue("sector", "");
    form.setValue("product_service", "");
  };

  const handleSectorChange = (value: string) => {
    setSelectedSector(value);
    // Since products are not nested under sectors in your data structure,
    // we keep the same products from the department
    const department = departmentsData.find(
      (d) => d.department === selectedDepartment
    );
    if (department) {
      setAvailableProducts(department.productsServices);
    }
    // Clear product service selection
    form.setValue("product_service", "");
  };

  const onSubmit = async (data: RfpFormValues) => {
    try {
      console.log("Form Data:", data);
      const uuid = handleGenerateUUID();

      const formData = {
        id: uuid,
        rfpTitle: data.rfpTitle,
        rfpDeadline: data.rfpDeadline,
        department: data.department,
        sector: data.sector,
        product_service: data.product_service,
        country: data.country,
        file: data.file,
      };

      console.log("Form Data:", formData);
      await rfpUpload(formData);
      console.log("RFP draft started successfully.");
    } catch (error) {
      console.error("Error starting RFP draft:", error);
    } finally {
      form.reset();
      setSelectedDepartment("");
      setSelectedSector("");
      setAvailableSectors([]);
      setAvailableProducts([]);
      onClose();
      router.refresh();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>Upload RFP</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-4">
              {/* First Row: RFP Title and Deadline */}
              <div className="grid grid-cols-2 gap-4">
                {/* RFP Title */}
                <div className="grid gap-1.5">
                  <Label htmlFor="rfpTitle">
                    RFP Title <b className="text-danger">&nbsp;*</b>
                  </Label>
                  <Input
                    type="text"
                    id="rfpTitle"
                    placeholder="Enter RFP Title"
                    {...form.register("rfpTitle")}
                  />
                  {form.formState.errors.rfpTitle && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.rfpTitle.message}
                    </p>
                  )}
                </div>

                {/* RFP Deadline */}
                <div className="grid gap-1.5">
                  <Label htmlFor="rfpDeadline">
                    RFP Deadline <b className="text-danger">&nbsp;*</b>
                  </Label>
                  <Input
                    type="date"
                    id="rfpDeadline"
                    {...form.register("rfpDeadline")}
                  />
                  {form.formState.errors.rfpDeadline && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.rfpDeadline.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Second Row: Department, Sector, Product/Service in one row */}
              <div className="grid grid-cols-3 gap-4">
                {/* Department Select */}
                <div className="space-y-2">
                  <Label htmlFor="department">
                    Department <b className="text-danger">&nbsp;*</b>
                  </Label>
                  <Select
                    onValueChange={(value) => {
                      form.setValue("department", value);
                      handleDepartmentChange(value);
                    }}
                    value={selectedDepartment}
                  >
                    <SelectTrigger id="department">
                      <SelectValue placeholder="Choose department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departmentsData.map((dept, index) => (
                        <SelectItem key={index} value={dept.department}>
                          {dept.department}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.department && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.department.message}
                    </p>
                  )}
                </div>

                {/* Sector Select */}
                <div className="space-y-2">
                  <Label htmlFor="sector">
                    Sector <b className="text-danger">&nbsp;*</b>
                  </Label>
                  <Select
                    onValueChange={(value) => {
                      form.setValue("sector", value);
                      handleSectorChange(value);
                    }}
                    value={selectedSector}
                    disabled={!selectedDepartment}
                  >
                    <SelectTrigger id="sector">
                      <SelectValue placeholder="Choose sector" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSectors.map((sector, index) => (
                        <SelectItem key={index} value={sector}>
                          {sector}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.sector && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.sector.message}
                    </p>
                  )}
                </div>

                {/* Product/Service Select */}
                <div className="space-y-2">
                  <Label htmlFor="product_service">
                    Product/Service <b className="text-danger">&nbsp;*</b>
                  </Label>
                  <Select
                    onValueChange={(value) =>
                      form.setValue("product_service", value)
                    }
                    disabled={!selectedDepartment}
                  >
                    <SelectTrigger id="product_service">
                      <SelectValue placeholder="Choose product/service" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableProducts.map((product, index) => (
                        <SelectItem key={index} value={product}>
                          {product}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.product_service && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.product_service.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Third Row: Country */}
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                  <Label htmlFor="country">
                    Country <b className="text-danger">&nbsp;*</b>
                  </Label>
                  <Select
                    onValueChange={(value) => form.setValue("country", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Country" />
                    </SelectTrigger>
                    <SelectContent>
                      {Countries.map((option: any) => (
                        <SelectItem
                          key={option.countryId}
                          value={option.countryName}
                        >
                          {option.countryName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.country && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.country.message}
                    </p>
                  )}
                </div>
              </div>

              {/* File Upload */}
              <div className="grid gap-1.5">
                <Label htmlFor="file">
                  Upload RFP Document <b className="text-danger">&nbsp;*</b>
                </Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      form.setValue("file", file);
                    }
                  }}
                />
                {form.formState.errors.file && (
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.file.message}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <DialogFooter>
              <div className="flex justify-end mt-6">
                <Button type="submit">Submit</Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
