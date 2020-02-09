import React, { useState } from "react";
import { history } from "../../App";
const style = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "calc(100% - 85px)"
  },
  img: {
    width: 217
  },
  btn: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: 100,
    height: 40,
    margin: "0 auto",
    marginTop: 20,
    cursor: "pointer",
    color: "#fff",
    fontSize: 16,
    fontWeight: 600
  }
};
const ProjectNodata = () => {
  return (
    <div className="project-nodata" style={style.container}>
      <div>
        <img
          src={require("../../image/nodata_progress.png")}
          alt="图片"
          style={style.img}
        />
        <div
          style={style.btn}
          className="linear-gradient-btn-hover"
          onClick={() => {
            history.push({
              pathname: "/backend/itemWrap/newproject",
              state: {
                type: "new",
                bread: ["项目中心", "项目管理", "新建项目"]
              }
            });
          }}
        >
          添加项目
        </div>
      </div>
    </div>
  );
};
export default ProjectNodata;
