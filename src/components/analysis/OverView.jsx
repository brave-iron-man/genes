import React, { useState, useEffect } from "react";
import { Tooltip, message } from "antd";
import { handleFetchGet } from "../../request/request";
import { storageFn } from "../../utils/utils";
import { history } from "../../App";
import "../../style/overView";

export const direct_obj = {
  MD: { url: "/analysisProcess/projectOverview", type: "inner" },
  TR: {
    url: "/transcriptomeProcess/transcriptomeOverview",
    type: "transcriptome"
  },
  BS: { url: "/bsaAnalysisProcess/bsaAnalysisOverview", type: "bsaAnalysis" },
  SC: { url: "/scbrowser" },
  MG: { url: "/metagenomeProcess/overview", type: "metagenome" },
  MI: { url: "/untargetedProcess/overview", type: "untargeted" },
  MT: { url: "/metagenomeProcess/overview", type: "macrotrans" }
};

export const toDirect = id => {
  if (!storageFn("token")) {
    message.warning("请先登录！");
    return;
  }
  handleFetchGet(`manager/demo/${id}`)
    .then(res => {
      if (res.data.code === 2000) {
        if (res.data.payload.message) {
          message.success(res.data.payload.message, 1);
        } else {
          let project_id = res.data.payload.data.project_id,
            tips = project_id.substr(0, 2);
          if (id <= 3) {
            history.push({
              pathname: direct_obj[tips].url,
              state: {
                type: direct_obj[tips].type,
                project_id: project_id
              }
            });
          } else if (id >= 8 && id <= 10) {
            message.warning("暂时不能跳转");
          } else {
            window.open(
              `${direct_obj[tips].url}?project_id=${project_id}${
                direct_obj[tips].type !== undefined
                  ? `&type=${direct_obj[tips].type}`
                  : ""
              }`,
              "_blank"
            );
          }
        }
      } else {
        message.error(res.data.message);
      }
    })
    .catch(() => {
      message.error("获取示例失败！");
    });
};

const OverView = () => {
  const [list_data, setList] = useState([]);

  useEffect(() => {
    setTimeout(() => {
      if (sessionStorage.getItem("analysisObj") != null) {
        let list = JSON.parse(sessionStorage.getItem("analysisObj")),
          list_data = [];
        for (let key in list) {
          list_data.push(list[key]);
        }
        list_data.sort((a, b) => {
          return a.id - b.id;
        });
        setList(list_data);
      } else {
        getSample();
      }
    }, 500);
  }, []);

  const getSample = () => {
    handleFetchGet("common/analysis/app_index/all").then(res => {
      if (res.data.code === 2000) {
        setList(res.data.apps_list);
      } else {
        message.error("暂无数据！");
      }
    });
  };

  const getCase = id => {
    toDirect(id);
  };

  return (
    <div className="analysis-overView-container">
      <div className="top-container">产品总览</div>
      <div className="overView-container">
        {list_data.map((item, index) => {
          return (
            <div className="list-details" key={index}>
              <div className={`top-img background-image${index}`}>
                <img src={item.app_image} />
              </div>
              <div className="title">
                {item.app_name}
                {item.new_or_old == "new" && (
                  <img src={require("../../image/new.png")} />
                )}
              </div>
              <Tooltip placement="top" title={item.app_description}>
                <div className="subtitle">
                  {item.app_description.substr(0, 35).length !==
                  item.app_description.length
                    ? item.app_description.substr(0, 35) + "..."
                    : item.app_description}
                </div>
              </Tooltip>

              <div className="button-container">
                <div
                  className="linear-gradient-btn-hover"
                  onClick={() => getCase(item.id)}
                >
                  立即体验
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OverView;
