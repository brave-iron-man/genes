import React, { Component } from "react";
import { Icon, Select, Tooltip, message } from "antd";
import processApi from "../../fetch/processApi";
import { handleFetchPostJson } from "../../request/request";
import "../../style/SNPindexStyle.less";

const { Option } = Select;
const long_chapter_obj = {
  snpIndexCalculation: "5_snpIndex/5.1_snpIndexCalc"
};
const long_chapter =
  long_chapter_obj[
    window.location.pathname.split("/")[
      window.location.pathname.split("/").length - 1
    ]
  ];

class BsaRecordComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }
  componentDidMount() {
    this.getRecordData(this.props.project_id);
  }

  recordSelect = () => {};
  reload = () => {};

  getRecordData = project_id => {
    handleFetchPostJson(processApi.record_list, {
      project_id: project_id,
      long_chapter: long_chapter
    }).then(res => {
      let params = {};
      if (res.data.code === 2000) {
        console.log(res.data);
        // if (type !== "origin") {
        //   params = {
        //     recordValue: type === "delete" ? "origin" : this.props.recordValue
        //   };
        // }
        // this.setState({
        //   ...params,
        //   recordArr: ["origin", ...res.data.record]
        // });
      } else {
        message.error(res.data.message);
      }
    });
  };

  render() {
    return (
      <div className="bsa-record-container">
        <div className="left-record-container">
          <div className="title">分析记录：</div>
          <div className="record-input-container">
            <Select
              value="origin"
              onChange={this.recordSelect}
              dropdownMatchSelectWidth={false}
            >
              <Option value="origin">origin</Option>
            </Select>
          </div>
        </div>
        <div className="right-reload-download-container">
          <Tooltip placement="top" title="重新加载">
            <div className="sync-container">
              <Icon type="sync" spin={false} onClick={this.reload} />
            </div>
          </Tooltip>
        </div>
      </div>
    );
  }
}

export default BsaRecordComponent;
