import React, { PureComponent } from "react";
import { history } from "../../App";
const style = {
  txt: {
    display: "inline-block",
    width: 101,
    height: 40,
    lineHeight: "40px",
    textAlign: "center",
    fontWeight: 600,
    fontSize: 16,
    cursor: "pointer",
    marginTop: 21,
    color: "#fff"
  }
};
const DocCenterEmpty = props => {
  const goEditor = () => {
    history.push({
      pathname: "/backend/center/cloudeditor",
      state: {
        type: "add",
        bread: props.newBread,
        page: props.page,
        route: props.route
      }
    });
  };
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100%"
      }}
      className="doc-center-empty"
    >
      <div style={{ textAlign: "center" }}>
        <img
          src={require("./../../image/add_document.png")}
          className="dc-empty-img"
          alt="img"
          style={{ display: "block" }}
        />
        <div
          onClick={goEditor}
          style={style.txt}
          className="linear-gradient-btn-hover dc-empty-txt"
        >
          添加文档
        </div>
      </div>
    </div>
  );
};
export default DocCenterEmpty;
