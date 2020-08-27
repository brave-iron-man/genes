import React from "react";
import { Table } from "antd";
import {
  software_columns,
  software_data
} from "../../analysisProcess/printPreviewData";
const SoftwareIntroduction = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body">
          <div className="top-title">所用软件介绍</div>
          <div className="content-body-details">
            <div className="article-container-title"></div>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <Table
                columns={software_columns}
                dataSource={software_data}
                pagination={false}
                bordered
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SoftwareIntroduction;
