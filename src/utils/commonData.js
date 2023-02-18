import React from "react";
import { IconFont } from "../../src/components/common/IconFontComponent";

const font_list = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" },
];

const font_list_image = [
  { name: "serif", value: "serif" },
  { name: "sans", value: "sans" },
  { name: "mono", value: "mono" },
];

const fontsize_list = [10, 11, 12, 13, 14, 15, 16];

const rotate_common_list = [0, 30, 45, 60, 90];

const markersArr = [
  {
    name: <IconFont icon="icon-o" style={{ color: "#aaa" }} />,
    value: "scatter",
  },
  {
    name: <IconFont icon="icon-T" style={{ color: "#aaa" }} />,
    value: "triangle",
  },
  {
    name: <IconFont icon="icon-S" style={{ color: "#aaa" }} />,
    value: "square",
  },
  {
    name: <IconFont icon="icon-Wireframe_square" style={{ color: "#aaa" }} />,
    value: "square1",
  },
  {
    name: <IconFont icon="icon-wireframe_circle" style={{ color: "#aaa" }} />,
    value: "scatter1",
  },
  {
    name: <IconFont icon="icon-plus" style={{ color: "#aaa" }} />,
    value: "cross",
  },
  {
    name: <IconFont icon="icon-Wireframe_triangle" style={{ color: "#aaa" }} />,
    value: "triangle1",
  },
  {
    name: (
      <IconFont icon="icon-multiplication_sign" style={{ color: "#aaa" }} />
    ),
    value: "cross1",
  },
  {
    name: <IconFont icon="icon-asterisk" style={{ color: "#aaa" }} />,
    value: "rice",
  },
];

export {
  font_list,
  font_list_image,
  fontsize_list,
  rotate_common_list,
  markersArr,
};
