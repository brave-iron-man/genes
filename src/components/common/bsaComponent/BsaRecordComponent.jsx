import React, { Component } from "react";
import { Icon, Select, Tooltip, message } from "antd";
import api from "../../../fetch/bsaAnalysisApi";
import { handleFetchPostJson } from "../../../request/request";

const { Option } = Select;
const long_chapter_obj = {
  snpIndexCalculation: "snpIndexCalc",
  snpIndexDistribution: "snpIndexPlot",
  regionalAnalysisOfTargetTraits: "snpIndexTarget",
  targetRegionGeneGo: "targetRegionGo",
  targetRegionGeneKegg: "targetRegionKegg"
};

class BsaRecordComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      recordArr: ["origin"]
    };
  }
  componentDidMount() {
    const long_chapter =
      long_chapter_obj[
        window.location.pathname.split("/")[
          window.location.pathname.split("/").length - 1
        ]
      ];
    this.getRecordData(this.props.project_id, long_chapter);
  }

  getRecordData = (project_id, long_chapter) => {
    handleFetchPostJson(api.record_list, {
      project_id: project_id,
      chapter: long_chapter
    }).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          recordArr: res.data.record_list
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  render() {
    const { isReload, rnumber } = this.props;
    const { recordArr } = this.state;
    return (
      <div className="bsa-record-container">
        <div className="left-record-container">
          <div className="title">分析记录：</div>
          <div className="record-input-container">
            <Select
              value={rnumber}
              onChange={this.props.recordSelect}
              dropdownMatchSelectWidth={false}
            >
              {recordArr.map(item => {
                return (
                  <Option value={item} key={item}>
                    {item}
                  </Option>
                );
              })}
            </Select>
          </div>
        </div>
        <div className="right-reload-download-container">
          {isReload ? (
            <Tooltip placement="top" title="重新加载">
              <div className="sync-container">
                <Icon type="sync" spin={false} onClick={this.reload} />
              </div>
            </Tooltip>
          ) : null}
        </div>
      </div>
    );
  }
}

export default BsaRecordComponent;
