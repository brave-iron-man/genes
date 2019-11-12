import React, { useState, useEffect, useLayoutEffect, Component } from "react";
import { Icon } from "antd";
import { handleFetchPostJson } from "../../request/request";
import api from "../../fetch/fetch";
import "../../style/previewInfo";
const PreviewInfo = props => {
  const [data, setData] = useState([]);
  const [tag, setTag] = useState(0);
  useEffect(() => {
    handleFetchPostJson(api.preview, {
      preview_filepath: props.preview.path
    })
      .then(res => {
        if (res.data.code === 2000) {
          setData(() =>
            res.data.return_data.tag
              ? [res.data.return_data.result]
              : res.data.return_data.result
          );
          setTag(res.data.return_data.tag);
        }
      })
      .catch(err => {});
  }, []);
  return (
    <div className="preview-info-box">
      <div className="preview-info">
        <div className="preview-info-header">
          <span className="preview-info-header-item1">文件预览</span>
          <Icon
            type="close"
            onClick={props.preview.close}
            className="preview-info-header-item2"
          />
        </div>
        <div className="preview-info-body">
          {data.map((item, index) =>
            tag ? (
              tag === 1 ? (
                <img
                  src={item}
                  className="preview-info-body-img"
                  key={"img" + index}
                />
              ) : (
                <div
                  className="preview-info-body-error"
                  key={"message" + index}
                >
                  {item}
                </div>
              )
            ) : (
              <div key={"txt" + index}>{item}</div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
export default PreviewInfo;
