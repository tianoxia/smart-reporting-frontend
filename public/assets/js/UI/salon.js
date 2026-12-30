
$(function () {
    'use strict';

    var fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
    var currentReport = null;
    var pendingReport = null;

    function money(v) { return fmt.format(parseFloat(v || 0)); }

    function escapeHtml(s) { return $('<div>').text(s == null ? '' : s).html(); }

    function empLabel(e) {
        return e.employeeName && e.employeeName !== e.employeeId ? e.employeeName : 'Employee ' + e.employeeId;
    }

    function buildStaffReportDiv() {
        return '<div class="panel panel-info">\
            <div class="panel-heading">Weekly Staff Report</div>\
            <div class="panel-body">\
                <style>\
                    @media (min-width: 992px) { #GetStaffReport { margin-left: 10px; } }\
                    @media (max-width: 991px) { #GetStaffReport { margin-top: 8px; } }\
                </style>\
                <form id="staff_searchform" name="staff_searchform" method="post" class="well form-horizontal" autocomplete="off">\
                    <div class="form-group">\
                        <label class="col-lg-2 col-md-2 col-sm-12 col-xs-12 control-label" for="StaffWeekStart" style="text-align:left;">Week Start:</label>\
                        <div class="col-lg-4 col-md-4 col-sm-12 col-xs-12">\
                            <input type="date" class="form-control" id="StaffWeekStart" name="StaffWeekStart" />\
                        </div>\
                        <div class="col-lg-2 col-md-3 col-sm-12 col-xs-12">\
                            <button type="submit" class="btn btn-info" id="GetStaffReport"><span class="glyphicon glyphicon-search"></span> Get Report</button>\
                        </div>\
                    </div>\
                </form>\
            </div>\
            <div class="panel-body staffreportpanel" style="display:none; padding-top:0;">\
                <div class="form-inline clearfix" style="margin-bottom:15px;">\
                    <label for="StaffPrintDate">Report date:</label>\
                    <select id="StaffPrintDate" class="form-control"><option value="">Select a date</option></select>\
                    <button type="button" class="btn btn-info pull-right" id="PrintDailyReport">\
                        <span class="glyphicon glyphicon-print"></span> Print Daily Report\
                    </button>\
                </div>\
                <p id="staffWeekRange" class="text-muted"></p>\
                <h4>Daily Totals</h4>\
                <div class="table-responsive">\
                    <table class="table table-striped table-condensed" id="tblStaffDaily" style="width:100%;"><thead class="bg-success"></thead><tbody></tbody></table>\
                </div>\
                <h4>Employee Totals</h4>\
                <div class="table-responsive">\
                    <table class="table table-striped table-condensed" id="tblStaffEmployee" style="width:100%;"><thead class="bg-success"></thead><tbody></tbody></table>\
                </div>\
            </div>\
        </div>';
    }

    function render(r) {
        currentReport = r;
        var dBody = '', weekTax = 0;
        var dateOptions = '<option value="">Select a date</option>';

        $.each(r.dailyReports || [], function (i, d) {
            var cash = parseFloat(d.posCashTotal || 0), card = parseFloat(d.posCardTotal || 0);
            var date = d.month + '/' + d.day + '/' + d.year;
            var isLatest = i === (r.dailyReports.length - 1);

            weekTax += parseFloat(d.taxAmount || 0);
            dateOptions += '<option value="' + i + '"' + (isLatest ? ' selected' : '') + '>' + escapeHtml(date) + '</option>';
            dBody += '<tr><td>' + escapeHtml(date) + '</td><td>' + money(cash + card) + '</td><td>' + money(cash) +
                '</td><td>' + money(card) + '</td><td>' + money(d.posRetailTotal) + '</td><td>' + money(d.posRetailTaxTotal) +
                '</td><td>' + money(d.posTipTotal) + '</td><td>' + money(d.posFeeTotal) + '</td><td>' + money(d.taxAmount) + '</td></tr>';
        });

        $('#StaffPrintDate').html(dateOptions);

        if (!dBody) dBody = '<tr><td colspan="9"><div class="alert alert-danger text-center">No Record Found</div></td></tr>';
        else dBody += '<tr class="bg-info"><td><b>Week Total</b></td><td><b>' + money(r.weekSalesTotal) + '</b></td><td><b>' + money(r.weekCashTotal) +
            '</b></td><td><b>' + money(r.weekCardTotal) + '</b></td><td><b>' + money(r.weekRetailTotal) + '</b></td><td><b>' + money(r.weekRetailTaxTotal) +
            '</b></td><td><b>' + money(r.weekTipTotal) + '</b></td><td><b>' + money(r.weekFeeTotal) + '</b></td><td><b>' + money(weekTax) + '</b></td></tr>';
        $('#tblStaffDaily thead').html('<tr><th>Date</th><th>Total Sales</th><th>Cash</th><th>Card</th><th>Retail</th><th>Retail Tax</th><th>Tips</th><th>Fees</th><th>Tax</th></tr>');
        $('#tblStaffDaily tbody').html(dBody);

        var eBody = '';
        $.each(r.employees || [], function (i, e) {
            eBody += '<tr><td>' + escapeHtml(empLabel(e)) + '</td><td>' + money(e.salesTotal) + '</td><td>' + money(e.cashTotal) + '</td><td>' + money(e.cardTotal) +
                '</td><td>' + money(e.retailTotal) + '</td><td>' + money(e.retailTaxTotal) + '</td><td>' + money(e.tipTotal) + '</td><td>' + money(e.feeTotal) + '</td></tr>';
        });
        if (!eBody) eBody = '<tr><td colspan="8"><div class="alert alert-danger text-center">No Record Found</div></td></tr>';
        $('#tblStaffEmployee thead').html('<tr><th>Employee</th><th>Sales</th><th>Cash</th><th>Card</th><th>Retail</th><th>Retail Tax</th><th>Tips</th><th>Fees</th></tr>');
        $('#tblStaffEmployee tbody').html(eBody);

        if (r.fromDate && r.toDate)
            $('#staffWeekRange').text('Week: ' + moment(r.fromDate).format('MM/DD/YYYY') + ' - ' + moment(r.toDate).format('MM/DD/YYYY'));
        $('.staffreportpanel').show();
    }

    function printDay(d) {
        var printWindow = window.open('', '_blank');
        if (!printWindow) {
            window.alert('The print window was blocked. Please allow pop-ups and try again.');
            return;
        }

        var date = escapeHtml(d.month + '/' + d.day + '/' + d.year);
        var cash = parseFloat(d.posCashTotal || 0);
        var card = parseFloat(d.posCardTotal || 0);
        var doc = printWindow.document;

        doc.open();
        doc.write(
            '<!doctype html><html><head><meta charset="utf-8">' +
            '<title>Daily Sales Report</title>' +
            '<style>' +
                'body { font-family: Arial, sans-serif; margin: 20px; }' +
                'table { border-collapse: collapse; width: 100%; }' +
                'th, td { border: 1px solid #777; padding: 6px; text-align: left; }' +
                '@media print { button { display: none; } }' +
            '</style></head><body>' +
            '<button type="button" onclick="window.print()">Print</button>' +
            '<h1>Daily Sales Report</h1><p>Date: ' + date + '</p>' +
            '<table><tbody>' +
            '<tr><th>Total Sales</th><td>' + money(cash + card) + '</td></tr>' +
            '<tr><th>Cash</th><td>' + money(cash) + '</td></tr>' +
            '<tr><th>Card</th><td>' + money(card) + '</td></tr>' +
            '<tr><th>Retail</th><td>' + money(d.posRetailTotal) + '</td></tr>' +
            '<tr><th>Retail Tax</th><td>' + money(d.posRetailTaxTotal) + '</td></tr>' +
            '<tr><th>Tips</th><td>' + money(d.posTipTotal) + '</td></tr>' +
            '<tr><th>Fees</th><td>' + money(d.posFeeTotal) + '</td></tr>' +
            '<tr><th>Tax</th><td>' + money(d.taxAmount) + '</td></tr>' +
            '</tbody></table></body></html>'
        );
        doc.close();
        printWindow.focus();
        printWindow.print();
    }

    function loadReport() {
        if (pendingReport) pendingReport.abort();

        currentReport = null;
        $('.staffreportpanel').hide();

        pendingReport = $.ajax({
            url: '/owner-api/weeklyreport',
            type: 'POST',
            contentType: 'application/json',
            headers: { 'X-CSRF-Token': localReportCsrfToken },
            data: JSON.stringify({ FromDate: $('#StaffWeekStart').val() }),
            success: render,
            error: function (xhr, status) {
                if (status === 'abort') return;
                var msg = xhr.responseText || 'Failed to load report';
                $('#staffWeekRange').text('');
                $('#StaffPrintDate').html('<option value="">Select a date</option>');
                $('.staffreportpanel').show();
                $('#tblStaffDaily thead, #tblStaffEmployee thead').empty();
                $('#tblStaffDaily tbody').html('<tr><td colspan="9"><div class="alert alert-danger text-center">' + escapeHtml(msg) + '</div></td></tr>');
                $('#tblStaffEmployee tbody').empty();
            },
            complete: function () {
                pendingReport = null;
            }
        });
    }

    $(document).on('click', 'a.staffreport', function (e) {
        e.preventDefault();
        if ($('.toggle-navbar').css('display') != 'none') {
            $('.toggle-navbar').trigger('click');
            $('.content-container').show();
            $('.page-footer').show();
        }
        $('.content-container').empty().append(buildStaffReportDiv());
        $('#StaffWeekStart').val(moment().subtract(7, 'days').startOf('isoWeek').format('YYYY-MM-DD'));
        loadReport();
    });

    $(document).on('submit', '#staff_searchform', function (e) {
        e.preventDefault();
        loadReport();
    });

    $(document).on('click', '#PrintDailyReport', function () {
        var selected = $('#StaffPrintDate').val();
        if (selected === '') {
            window.alert('Please select a report date.');
            return;
        }

        var index = Number(selected);
        if (!currentReport || !currentReport.dailyReports || !currentReport.dailyReports[index]) {
            window.alert('The daily report is no longer available. Please reload it and try again.');
            return;
        }

        printDay(currentReport.dailyReports[index]);
    });
});
